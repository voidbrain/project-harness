// F-108-T03: per-file test timing.
export default async function* timingReporter(source) {
  for await (const _ of source);
}
