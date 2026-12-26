import axios from "axios";
import { decodeHTML } from "entities";

interface EventData {
	id: number;
	/** The title of the movie, with HTML entities. */
	title: string;
	/** The page of the movie on the Plaza website. */
	url: string;
	/** The start of the event in 'yyyy-mm-dd hh:mm:ss' format and in UTC. */
	utc_start_date: string;
	/** The end of the event in 'yyyy-mm-dd hh:mm:ss' format and in UTC. */
	utc_end_date: string;
	/** The genres of the movie, with HTML entities in their name. */
	categories: { name: string }[];
}

interface PlazaEventsResponse {
	events: EventData[];
	/** The url of the next page, missing on the last page. */
	next_rest_url?: string;
}

export interface PlazaPerformance {
	id: number;
	url: string;
	title: string;
	genres: string[];
	start: Date;
	end: Date;
	location: string;
}

const EVENTS_URL =
	"https://plaza-mons.be/wp-json/tribe/events/v1/events?per_page=50";
const LOCATION = "Plaza Arthouse Cinema, Rue de Nimy 12, 7000 Mons, Belgique";

function parseUtcDate(date: string): Date {
	return new Date(`${date.replace(" ", "T")}Z`);
}

export async function getPlazaEvents(): Promise<PlazaPerformance[]> {
	const events: EventData[] = [];
	let nextUrl: string | undefined = EVENTS_URL;

	while (nextUrl) {
		const { data }: { data: PlazaEventsResponse } =
			await axios.get<PlazaEventsResponse>(nextUrl);
		events.push(...data.events);
		nextUrl = data.next_rest_url;
	}

	return events.map((event) => ({
		id: event.id,
		url: event.url,
		title: decodeHTML(event.title),
		genres: event.categories.map((category) => decodeHTML(category.name)),
		start: parseUtcDate(event.utc_start_date),
		end: parseUtcDate(event.utc_end_date),
		location: LOCATION,
	}));
}
