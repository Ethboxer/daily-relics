// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/DailyRelics.sol";

contract DeployDailyRelics is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        DailyRelics game = new DailyRelics();
        console.log("DailyRelics deployed at:", address(game));

        vm.stopBroadcast();
    }
}
