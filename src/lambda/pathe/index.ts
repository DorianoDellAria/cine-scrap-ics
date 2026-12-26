import { uploadCalendar } from "../utils/ical";
import { getPatheEvents } from "./pathe";

export const handler = async () => {
	await uploadCalendar("pathe-charleroi.ics", await getPatheEvents());
};
