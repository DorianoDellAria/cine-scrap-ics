import { generateCalendar, uploadCalendar } from "./ical";
import { getPlazaEvents } from "./plaza";

export const handler = async () => {
	const performances = await getPlazaEvents();
	await uploadCalendar(generateCalendar(performances));
};
