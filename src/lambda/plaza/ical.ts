import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import * as ics from "ics";
import type { PlazaPerformance } from "./plaza";

export function generateCalendar(performances: PlazaPerformance[]): string {
	const { error, value } = ics.createEvents(
		performances.map((performance) => {
			const description = [performance.url];
			if (performance.genres.length > 0) {
				description.unshift(`Genres: ${performance.genres.join(", ")}`);
			}

			return {
				uid: `${performance.id}@plaza-mons.be`,
				title: performance.title,
				start: performance.start.getTime(),
				end: performance.end.getTime(),
				description: description.join("\n"),
				url: performance.url,
				location: performance.location,
			};
		}),
	);

	if (error || !value) {
		throw error ?? new Error("Failed to generate the ics file");
	}

	return value;
}

export async function uploadCalendar(calendar: string) {
	const s3Client = new S3Client({});
	await s3Client.send(
		new PutObjectCommand({
			Bucket: process.env.BUCKET_NAME,
			Key: "plaza.ics",
			Body: calendar,
		}),
	);
}
