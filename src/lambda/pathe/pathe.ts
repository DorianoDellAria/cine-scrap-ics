import axios from "axios";
import type { Performance } from "../utils/ical";

interface Show {
	slug: string;
	title: string;
}

interface ShowsResponse {
	/** All the shows of the Pathé cinemas in Belgium. */
	shows: Show[];
}

interface CinemaShowsResponse {
	/** The shows of the cinema. Key: slug of the show. */
	shows: { [slug: string]: unknown };
}

interface ShowtimesResponse {
	/** Key: the day of the showtimes in 'yyyy-mm-dd' format. */
	[date: string]: {
		/** The start in 'yyyy-mm-dd hh:mm:ss' format and in Belgium timezone. */
		time: string;
		/** The end in 'yyyy-mm-dd hh:mm:ss' format and in Belgium timezone. */
		endTime: string;
		version: string;
		auditoriumName: string;
		/** The url to buy a ticket, unique for each showtime. */
		refCmd: string;
	}[];
}

const CINEMA_SLUG = "cinema-pathe-charleroi";
const LOCATION = "Pathé Charleroi, Grand'Rue 143, 6000 Charleroi, Belgique";
const VERSIONS: { [version: string]: string } = { vfbe: "VF", vobe: "VO" };

const patheApi = axios.create({
	baseURL: "https://www.pathe.be/api",
	params: { language: "fr" },
	headers: {
		// The API answers 403 to the default user agent of axios.
		"User-Agent":
			"Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:161.0) Gecko/20100101 Firefox/161.0",
	},
});

function parseDate(date: string): Date {
	return new Date(date.replace(" ", "T"));
}

async function getShowPerformances(show: Show): Promise<Performance[]> {
	const { data } = await patheApi.get<ShowtimesResponse>(
		`/show/${show.slug}/showtimes/${CINEMA_SLUG}`,
	);

	return Object.values(data)
		.flat()
		.map((showtime) => ({
			uid: `${showtime.refCmd.split("/").pop()}@pathe.be`,
			title: `${show.title} - ${VERSIONS[showtime.version] ?? showtime.version}`,
			description: `Salle ${showtime.auditoriumName}\n${showtime.refCmd}`,
			start: parseDate(showtime.time),
			end: parseDate(showtime.endTime),
			location: LOCATION,
			url: showtime.refCmd,
		}));
}

export async function getPatheEvents(): Promise<Performance[]> {
	const [{ data: allShows }, { data: cinemaShows }] = await Promise.all([
		patheApi.get<ShowsResponse>("/shows"),
		patheApi.get<CinemaShowsResponse>(`/cinema/${CINEMA_SLUG}/shows`),
	]);

	const performances = await Promise.all(
		allShows.shows
			.filter((show) => show.slug in cinemaShows.shows)
			.map(getShowPerformances),
	);

	return performances.flat();
}
