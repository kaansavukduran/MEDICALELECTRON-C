import exam from "./exam.js";

export const wards = [...exam];
export const additions = wards.flatMap(room=>room.items);
export const directory = wards.map(({items,...room})=>room);
