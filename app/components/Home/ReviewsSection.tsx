import { getReviews } from "../../lib/reviews";
import ReviewsCarousel from "./ReviewsCarousel";

export default async function ReviewsSection() {
  const reviews = await getReviews();
  return <ReviewsCarousel reviews={reviews} />;
}
