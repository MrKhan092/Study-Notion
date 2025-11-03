import React, { useEffect, useState } from "react"
import ReactStars from "react-rating-stars-component"
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react"

// Import Swiper styles
import "swiper/css"
import "swiper/css/free-mode"
import "swiper/css/pagination"
import "../../App.css"
// Icons
import { FaStar } from "react-icons/fa"
// Import required modules (from swiper/modules for v9+)
import { Autoplay, FreeMode, Pagination } from "swiper/modules"

// Get apiFunction and the endpoint
import { apiConnector } from "../../services/apiconnector"
import { ratingsEndpoints } from "../../services/apis"

function ReviewSlider() {
  const [reviews, setReviews] = useState([])
  const truncateWords = 15

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await apiConnector(
          "GET",
          ratingsEndpoints.REVIEWS_DETAILS_API
        )
        if (mounted && data?.success) {
          setReviews(data?.data ?? [])
        }
      } catch (err) {
        console.error("Failed to fetch reviews:", err)
      }
    })()

    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="text-white">
      <div className="my-[50px] h-[184px] max-w-maxContentTab lg:max-w-maxContent">
        <Swiper
          slidesPerView={4}
          spaceBetween={25}
          loop={true}
          freeMode={true}
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
          }}
          modules={[FreeMode, Pagination, Autoplay]}
          className="w-full "
        >
          {reviews.map((review, i) => {
            const rating = review?.rating ?? 0
            const firstName = review?.user?.firstName ?? ""
            const lastName = review?.user?.lastName ?? ""
            const name = `${firstName} ${lastName}`.trim() || "Anonymous"
            const avatar = review?.user?.image
              ? review.user.image
              : `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(
                  name
                )}`
            const courseName = review?.course?.courseName ?? ""
            const text = review?.review ?? ""
            const shortText =
              text.split(" ").length > truncateWords
                ? `${text.split(" ").slice(0, truncateWords).join(" ")} ...`
                : text

            return (
              <SwiperSlide key={review?._id ?? i}>
                <div className="flex flex-col gap-3 bg-richblack-800 p-3 text-[14px] text-richblack-25">
                  <div className="flex items-center gap-4">
                    <img
                      src={avatar}
                      alt={name}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div className="flex flex-col">
                      <h1 className="font-semibold text-richblack-5">{name}</h1>
                      <h2 className="text-[12px] font-medium text-richblack-500">
                        {courseName}
                      </h2>
                    </div>
                  </div>
                  <p className="font-medium text-richblack-25">{shortText}</p>
                  <div className="flex items-center gap-2 ">
                    <h3 className="font-semibold text-yellow-100">
                      {rating.toFixed(1)}
                    </h3>
                    <ReactStars
                      count={5}
                      value={rating}
                      size={20}
                      edit={false}
                      activeColor="#ffd700"
                      emptyIcon={<FaStar />}
                      fullIcon={<FaStar />}
                    />
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
        </Swiper>
      </div>
    </div>
  )
}

export default ReviewSlider
