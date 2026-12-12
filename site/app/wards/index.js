import cardio from "./cardio.js";
import emergency from "./emergency.js";
import exam from "./exam.js";

export const wards = [...exam,...emergency,...cardio];
export const additions = wards.flatMap(room=>room.items);
export const directory = wards.map(({items,...room})=>room);
