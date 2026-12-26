import { uploadCalendar } from "../utils/ical";
import { getImagixEvents } from "./imagix";

export const handler = async () => {
	await uploadCalendar("imagix-mons.ics", await getImagixEvents());
};
