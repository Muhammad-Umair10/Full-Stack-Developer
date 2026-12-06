import { getReviews } from "../../lib/reviews";
import ReviewsCarousel from "./ReviewsCarousel";

export default async function ReviewsSection() {
  const reviews = await getReviews();
  if (reviews.length === 0) {
    return null;
  }
  return <ReviewsCarousel reviews={reviews} />;
}
