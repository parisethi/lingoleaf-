import { Suspense } from "react";
import LessonPlayer from "./LessonPlayer";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <LessonPlayer />
    </Suspense>
  );
}
