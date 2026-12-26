import { uploadCalendar } from "../utils/ical";
import { getPlazaEvents } from "./plaza";

export const handler = async () => {
	await uploadCalendar("plaza.ics", await getPlazaEvents());
};
