// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title DailyRelics
 * @notice Core contract for the Daily Relics idle RPG mini-game on Base.
 *         Handles daily check-ins, season points, upgrades, and milestone badges.
 */
contract DailyRelics {
    // ─── Events ──────────────────────────────────────────────
    event CheckedIn(address indexed user, uint256 day, uint256 points);
    event Upgraded(address indexed user, uint8 upgradeType, uint256 newLevel);
    event RareItemCrafted(address indexed user, uint256 indexed itemId, uint256 timestamp);
    event BadgeMinted(address indexed user, uint256 indexed badgeId);

    // ─── Constants ───────────────────────────────────────────
    uint256 public constant POINTS_PER_CHECKIN = 10;
    uint256 public constant STREAK_BONUS = 5;
    uint256 public constant UPGRADE_BASE_COST = 50;
    uint8 public constant MAX_UPGRADE_TYPES = 3; // 0: DropRate, 1: EnergyCap, 2: QuestSlots

    // ─── State ───────────────────────────────────────────────
    mapping(address => mapping(uint256 => bool)) public hasCheckedIn;
    mapping(address => uint256) public seasonPoints;
    mapping(address => uint256) public streak;
    mapping(address => uint256) public lastCheckInDay;
    mapping(address => uint256) public totalCheckIns;

    // upgradeLevel[user][type] => level
    mapping(address => mapping(uint8 => uint256)) public upgradeLevel;

    // Soulbound badges: badges[user][badgeId] => true
    mapping(address => mapping(uint256 => bool)) public badges;

    // Rare item counter for unique IDs
    uint256 public nextRareItemId;

    // ─── Views ───────────────────────────────────────────────

    /// @notice Returns the current UTC day index.
    function getCurrentDay() public view returns (uint256) {
        return block.timestamp / 86400;
    }

    /// @notice Returns the cost to upgrade a given type for a user.
    function getUpgradeCost(address user, uint8 upgradeType) public view returns (uint256) {
        return UPGRADE_BASE_COST * (upgradeLevel[user][upgradeType] + 1);
    }

    /// @notice Returns full player stats.
    function getPlayerStats(address user) external view returns (
        uint256 points,
        uint256 currentStreak,
        uint256 lastDay,
        uint256 totalChecks,
        bool checkedInToday,
        uint256[3] memory upgrades
    ) {
        uint256 today = getCurrentDay();
        points = seasonPoints[user];
        currentStreak = streak[user];
        lastDay = lastCheckInDay[user];
        totalChecks = totalCheckIns[user];
        checkedInToday = hasCheckedIn[user][today];
        for (uint8 i = 0; i < 3; i++) {
            upgrades[i] = upgradeLevel[user][i];
        }
    }

    // ─── Check-In ────────────────────────────────────────────

    /// @notice Daily check-in. Can only be called once per UTC day per address.
    function checkIn() external {
        uint256 today = getCurrentDay();
        require(!hasCheckedIn[msg.sender][today], "Already checked in today");

        hasCheckedIn[msg.sender][today] = true;
        totalCheckIns[msg.sender]++;

        uint256 points = POINTS_PER_CHECKIN;

        // Streak logic
        if (lastCheckInDay[msg.sender] == today - 1) {
            streak[msg.sender]++;
            points += streak[msg.sender] * STREAK_BONUS;
        } else {
            streak[msg.sender] = 1;
        }

        lastCheckInDay[msg.sender] = today;
        seasonPoints[msg.sender] += points;

        emit CheckedIn(msg.sender, today, points);

        // Auto-mint streak badges at milestones
        _checkStreakBadge(msg.sender);
    }

    // ─── Upgrades ────────────────────────────────────────────

    /// @notice Spend season points to upgrade. Types: 0=DropRate, 1=EnergyCap, 2=QuestSlots
    function upgrade(uint8 upgradeType) external {
        require(upgradeType < MAX_UPGRADE_TYPES, "Invalid upgrade type");

        uint256 currentLevel = upgradeLevel[msg.sender][upgradeType];
        uint256 cost = UPGRADE_BASE_COST * (currentLevel + 1);
        require(seasonPoints[msg.sender] >= cost, "Not enough points");

        seasonPoints[msg.sender] -= cost;
        upgradeLevel[msg.sender][upgradeType] = currentLevel + 1;

        emit Upgraded(msg.sender, upgradeType, currentLevel + 1);
    }

    // ─── Rare Item Crafting (called by server/relayer) ───────

    /// @notice Record a rare item craft onchain for verifiability.
    function recordRareCraft(address user) external returns (uint256 itemId) {
        itemId = nextRareItemId++;
        emit RareItemCrafted(user, itemId, block.timestamp);
    }

    // ─── Internal ────────────────────────────────────────────

    function _checkStreakBadge(address user) internal {
        uint256 s = streak[user];
        uint256 badgeId;

        if (s == 7) badgeId = 1;       // Week Warrior
        else if (s == 30) badgeId = 2;  // Monthly Master
        else if (s == 100) badgeId = 3; // Century Legend
        else return;

        if (!badges[user][badgeId]) {
            badges[user][badgeId] = true;
            emit BadgeMinted(user, badgeId);
        }
    }
}
