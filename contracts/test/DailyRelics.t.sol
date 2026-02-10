// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/DailyRelics.sol";

contract DailyRelicsTest is Test {
    DailyRelics public game;
    address public alice = address(0xA11CE);
    address public bob = address(0xB0B);

    function setUp() public {
        game = new DailyRelics();
        vm.deal(alice, 1 ether);
        vm.deal(bob, 1 ether);
    }

    // ─── Check-In Tests ──────────────────────────────────────

    function testCheckIn() public {
        vm.prank(alice);
        game.checkIn();

        uint256 today = block.timestamp / 86400;
        assertTrue(game.hasCheckedIn(alice, today));
        assertEq(game.seasonPoints(alice), 10); // base points, streak=1
        assertEq(game.streak(alice), 1);
        assertEq(game.totalCheckIns(alice), 1);
    }

    function testCannotCheckInTwiceSameDay() public {
        vm.prank(alice);
        game.checkIn();

        vm.prank(alice);
        vm.expectRevert("Already checked in today");
        game.checkIn();
    }

    function testCheckInNextDay() public {
        vm.prank(alice);
        game.checkIn();

        // Advance 1 day
        vm.warp(block.timestamp + 86400);

        vm.prank(alice);
        game.checkIn();

        assertEq(game.streak(alice), 2);
        // Day 1: 10 points (streak=1)
        // Day 2: 10 + 2*5 = 20 points (streak=2)
        assertEq(game.seasonPoints(alice), 30);
    }

    function testStreakResetsAfterMissedDay() public {
        vm.prank(alice);
        game.checkIn();

        // Skip 2 days
        vm.warp(block.timestamp + 86400 * 2);

        vm.prank(alice);
        game.checkIn();

        assertEq(game.streak(alice), 1); // Reset
        assertEq(game.seasonPoints(alice), 20); // 10 + 10
    }

    function testMultipleUsersIndependent() public {
        vm.prank(alice);
        game.checkIn();

        vm.prank(bob);
        game.checkIn();

        assertEq(game.seasonPoints(alice), 10);
        assertEq(game.seasonPoints(bob), 10);
    }

    // ─── Streak Bonus Accumulation ───────────────────────────

    function testStreakBonusAccumulation() public {
        // Check in 5 consecutive days
        for (uint256 i = 0; i < 5; i++) {
            if (i > 0) vm.warp(block.timestamp + 86400);
            vm.prank(alice);
            game.checkIn();
        }

        assertEq(game.streak(alice), 5);
        // Day 1: 10 (streak=1)
        // Day 2: 10 + 2*5 = 20 (streak=2)
        // Day 3: 10 + 3*5 = 25 (streak=3)
        // Day 4: 10 + 4*5 = 30 (streak=4)
        // Day 5: 10 + 5*5 = 35 (streak=5)
        assertEq(game.seasonPoints(alice), 120);
    }

    // ─── Check-In Events ─────────────────────────────────────

    function testCheckInEmitsEvent() public {
        uint256 today = block.timestamp / 86400;

        vm.prank(alice);
        vm.expectEmit(true, false, false, true);
        emit DailyRelics.CheckedIn(alice, today, 10);
        game.checkIn();
    }

    // ─── Upgrade Tests ───────────────────────────────────────

    function testUpgrade() public {
        // Give alice enough points (check in many days)
        _givePoints(alice, 200);

        vm.prank(alice);
        game.upgrade(0); // DropRate, cost = 50 * 1 = 50

        assertEq(game.upgradeLevel(alice, 0), 1);
        assertEq(game.seasonPoints(alice), 150);
    }

    function testUpgradeCostIncreases() public {
        _givePoints(alice, 500);

        vm.prank(alice);
        game.upgrade(0); // cost 50

        vm.prank(alice);
        game.upgrade(0); // cost 100

        assertEq(game.upgradeLevel(alice, 0), 2);
        assertEq(game.seasonPoints(alice), 350); // 500 - 50 - 100
    }

    function testUpgradeFailsInsufficientPoints() public {
        vm.prank(alice);
        vm.expectRevert("Not enough points");
        game.upgrade(0);
    }

    function testUpgradeInvalidType() public {
        _givePoints(alice, 200);

        vm.prank(alice);
        vm.expectRevert("Invalid upgrade type");
        game.upgrade(3);
    }

    function testUpgradeEmitsEvent() public {
        _givePoints(alice, 200);

        vm.prank(alice);
        vm.expectEmit(true, false, false, true);
        emit DailyRelics.Upgraded(alice, 0, 1);
        game.upgrade(0);
    }

    // ─── Player Stats View ───────────────────────────────────

    function testGetPlayerStats() public {
        vm.prank(alice);
        game.checkIn();

        (
            uint256 points,
            uint256 currentStreak,
            uint256 lastDay,
            uint256 totalChecks,
            bool checkedInToday,
            uint256[3] memory upgrades
        ) = game.getPlayerStats(alice);

        assertEq(points, 10);
        assertEq(currentStreak, 1);
        assertEq(lastDay, block.timestamp / 86400);
        assertEq(totalChecks, 1);
        assertTrue(checkedInToday);
        assertEq(upgrades[0], 0);
        assertEq(upgrades[1], 0);
        assertEq(upgrades[2], 0);
    }

    // ─── Rare Item Craft ─────────────────────────────────────

    function testRecordRareCraft() public {
        uint256 itemId = game.recordRareCraft(alice);
        assertEq(itemId, 0);

        uint256 itemId2 = game.recordRareCraft(bob);
        assertEq(itemId2, 1);
    }

    // ─── Badge Minting ───────────────────────────────────────

    function testWeekStreakBadge() public {
        for (uint256 i = 0; i < 7; i++) {
            if (i > 0) vm.warp(block.timestamp + 86400);
            vm.prank(alice);
            game.checkIn();
        }

        assertTrue(game.badges(alice, 1)); // Week Warrior
    }

    // ─── Helpers ─────────────────────────────────────────────

    function _givePoints(address user, uint256 amount) internal {
        // Check in enough days to accumulate points
        uint256 accumulated = 0;
        uint256 day = 0;
        while (accumulated < amount) {
            if (day > 0) vm.warp(block.timestamp + 86400);
            vm.prank(user);
            game.checkIn();
            day++;
            accumulated = game.seasonPoints(user);
        }
    }
}
