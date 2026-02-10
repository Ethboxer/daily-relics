import { getContractAddress } from "./constants";

export const DAILY_RELICS_ABI = [
  {
    type: "function",
    name: "checkIn",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "upgrade",
    inputs: [{ name: "upgradeType", type: "uint8", internalType: "uint8" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "recordRareCraft",
    inputs: [{ name: "user", type: "address", internalType: "address" }],
    outputs: [{ name: "itemId", type: "uint256", internalType: "uint256" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getCurrentDay",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getPlayerStats",
    inputs: [{ name: "user", type: "address", internalType: "address" }],
    outputs: [
      { name: "points", type: "uint256", internalType: "uint256" },
      { name: "currentStreak", type: "uint256", internalType: "uint256" },
      { name: "lastDay", type: "uint256", internalType: "uint256" },
      { name: "totalChecks", type: "uint256", internalType: "uint256" },
      { name: "checkedInToday", type: "bool", internalType: "bool" },
      { name: "upgrades", type: "uint256[3]", internalType: "uint256[3]" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getUpgradeCost",
    inputs: [
      { name: "user", type: "address", internalType: "address" },
      { name: "upgradeType", type: "uint8", internalType: "uint8" },
    ],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "seasonPoints",
    inputs: [{ name: "", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "hasCheckedIn",
    inputs: [
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "uint256", internalType: "uint256" },
    ],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "streak",
    inputs: [{ name: "", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "upgradeLevel",
    inputs: [
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "uint8", internalType: "uint8" },
    ],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "badges",
    inputs: [
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "uint256", internalType: "uint256" },
    ],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
  },
  {
    type: "event",
    name: "CheckedIn",
    inputs: [
      { name: "user", type: "address", indexed: true, internalType: "address" },
      { name: "day", type: "uint256", indexed: false, internalType: "uint256" },
      { name: "points", type: "uint256", indexed: false, internalType: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "Upgraded",
    inputs: [
      { name: "user", type: "address", indexed: true, internalType: "address" },
      { name: "upgradeType", type: "uint8", indexed: false, internalType: "uint8" },
      { name: "newLevel", type: "uint256", indexed: false, internalType: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "RareItemCrafted",
    inputs: [
      { name: "user", type: "address", indexed: true, internalType: "address" },
      { name: "itemId", type: "uint256", indexed: true, internalType: "uint256" },
      { name: "timestamp", type: "uint256", indexed: false, internalType: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "BadgeMinted",
    inputs: [
      { name: "user", type: "address", indexed: true, internalType: "address" },
      { name: "badgeId", type: "uint256", indexed: true, internalType: "uint256" },
    ],
    anonymous: false,
  },
] as const;

export function getContractConfig() {
  return {
    address: getContractAddress(),
    abi: DAILY_RELICS_ABI,
  } as const;
}
