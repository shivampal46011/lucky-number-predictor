import * as zod from "zod";
// Validation Schemas for the different game types
export const tarotValidation = zod.object({
    game: zod.literal("tarot"),
});

export const luckyNumberValidation = zod.object({
    game: zod.literal("lucky_number"),
    luckyNumber: zod.number().min(100, "Number must be greater than or equal to 100").max(9999, "Number must be less than or equal to 9999"),
});

export const luckyWheelValidation = zod.object({
    game: zod.literal("lucky_wheel"),
});

export const luckyProphetValidation = zod.object({
    game: zod.literal("lucky_prophet"),
    dream: zod.string().optional(),
    fullName: zod.string().optional(),
    dob: zod.string().optional(), // Date format validation
});

export const luckyBallValidation = zod.object({
    game: zod.literal("lucky_ball"),
});