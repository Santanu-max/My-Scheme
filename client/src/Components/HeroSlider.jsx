import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

import banner3 from "../assets/banner3.webp";
import banner4 from "../assets/banner4.webp";
import banner6 from "../assets/banner6.webp";
import banner7 from "../assets/banner7.webp";

const SLIDES = [
  {
    src: banner3,
    route:
      "/schemes/mission-vatsalya-child-protection-services-and-child-welfare-services",
  },
  {
    src: banner4,
    route: "/schemes/pradhan-mantri-suraksha-bima-yojana",
  },
  {
    src: banner6,
    route: "/schemes/pradhan-mantri-vidyalaxmi-pm-vidyalaxmi-scheme",
  },
  {
    src: banner7,
    route:
      "/schemes/pm-yasasvi-top-class-school-education-for-obc-ebc-and-dnt-students",
  },
];

function HeroSlider() {
  const navigate = useNavigate();

  return (
    <div className="hero-slider w-full pt-[72px] md:pt-0">
      <Swiper
        modules={[Autoplay, Navigation]}
        slidesPerView={1}
        spaceBetween={0}
        loop={true}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        navigation={true}
        className="w-full"
      >
        {SLIDES.map((slide, i) => (
          <SwiperSlide key={slide.route}>
            <img
              src={slide.src}
              alt={`myScheme Image ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              width={1920}
              height={807}
              decoding="async"
              className="block h-auto w-full cursor-pointer border-0"
              style={{ color: "transparent" }}
              onClick={() => navigate(slide.route)}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigate(slide.route);
              }}
              role="link"
              tabIndex={0}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default HeroSlider;
