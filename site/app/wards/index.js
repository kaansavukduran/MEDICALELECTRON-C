import specialties from "./specialties.js";
import surgery from "./surgery.js";
import maternity from "./maternity.js";
import laboratory from "./laboratory.js";
import imaging from "./imaging.js";
import critical from "./critical.js";
import cardio from "./cardio.js";
import emergency from "./emergency.js";
import exam from "./exam.js";

export const wards = [...exam,...emergency,...cardio,...critical,...imaging,...laboratory,...maternity,...surgery,...specialties];
export const additions = wards.flatMap(room=>room.items);
export const directory = wards.map(({items,...room})=>room);
