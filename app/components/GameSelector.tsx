// components/GameSelector.tsx
'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSearchParams, useRouter } from 'next/navigation';

const GameSelector = () => {
  const router = useRouter();
  const searchParams = new URLSearchParams(useSearchParams()?.toString() || '');
  const currentGame = searchParams.get("game") || "lucky_prophet"; // default game

  const handleGameChange = (game: string) => {
    searchParams.set("game", game);
    router.replace(`?${searchParams.toString()}`);
  };

  return (
    <Select value={currentGame} onValueChange={handleGameChange}>
      <SelectTrigger className="w-[160px]">
        <SelectValue placeholder="Select Game" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="lucky_prophet">Lucky Prophet</SelectItem>
        <SelectItem value="tarot">Tarot</SelectItem>
        <SelectItem value="lucky_number">Lucky Number</SelectItem>
        <SelectItem value="lucky_wheel">Lucky Wheel</SelectItem>
        <SelectItem value="lucky_ball">Lucky Ball</SelectItem>
      </SelectContent>
    </Select>
  );
};

export default GameSelector;
