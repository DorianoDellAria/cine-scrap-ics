import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import * as ics from "ics";

export interface Performance {
	/** Must stay the same between two updates of the calendar. */
	uid: string;
	title: string;
	description: string;
	start: Date;
	end: Date;
	location: string;
	url: string;
}

export function generateCalendar(performances: Performance[]): string {
	const { error, value } = ics.createEvents(
		performances.map((performance) => ({
			...performance,
			start: performance.start.getTime(),
			end: performance.end.getTime(),
		})),
	);

	if (error || !value) {
		throw error ?? new Error("Failed to generate the ics file");
	}

	return value;
}

export async function uploadCalendar(
	fileName: string,
	performances: Performance[],
) {
	const s3Client = new S3Client({});
	await s3Client.send(
		new PutObjectCommand({
			Bucket: process.env.BUCKET_NAME,
			Key: fileName,
			Body: generateCalendar(performances),
		}),
	);
}
