"use client";

import { useState, useEffect, useCallback } from "react";

interface InventoryItem {
  itemType: string;
  quantity: number;
  rarity: string;
}

export function useInventory(isLoggedIn: boolean) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInventory = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await fetch("/api/inventory");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setItems(data.items);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return { items, isLoading, fetchInventory };
}
