// import React, { useState, useEffect } from "react";

// import "./custom.slider.css";

// function CustomCarousel({ children }) {
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [slideDone, setSlideDone] = useState(true);
//   const [timeID, setTimeID] = useState(null);

//   useEffect(() => {
//     if (slideDone) {
//       setSlideDone(false);
//       setTimeID(
//         setTimeout(() => {
//           slideNext();
//           setSlideDone(true);
//         }, 5000)
//       );
//     }
//   }, [slideDone]);

//   const slideNext = () => {
//     setActiveIndex((val) => {
//       if (val >= children.length - 1) {
//         return 0;
//       } else {
//         return val + 1;
//       }
//     });
//   };

//   const slidePrev = () => {
//     setActiveIndex((val) => {
//       if (val <= 0) {
//         return children.length - 1;
//       } else {
//         return val - 1;
//       }
//     });
//   };

//   const AutoPlayStop = () => {
//     if (timeID > 0) {
//       clearTimeout(timeID);
//       setSlideDone(false);
//     }
//   };

//   const AutoPlayStart = () => {
//     if (!slideDone) {
//       setSlideDone(true);
//     }
//   };

//   return (
//     <div
//       className="container__slider"
//       onMouseEnter={AutoPlayStop}
//       onMouseLeave={AutoPlayStart}
//     >
//       {children.map((item, index) => {
//         return (
//           <div
//             className={"slider__item slider__item-active-" + (activeIndex + 1)}
//             key={index}
//           >
//             {item}
//           </div>
//         );
//       })}

//       <div className="container__slider__links">
//         {children.map((item, index) => {
//           return (
//             <button
//               key={index}
//               className={
//                 activeIndex === index
//                   ? "container__slider__links-small container__slider__links-small-active"
//                   : "container__slider__links-small"
//               }
//               onClick={(e) => {
//                 e.preventDefault();
//                 setActiveIndex(index);
//               }}
//             ></button>
//           );
//         })}
//       </div>

//       <button
//         className="slider__btn-next"
//         onClick={(e) => {
//           e.preventDefault();
//           slideNext();
//         }}
//       >
//         {">"}
//       </button>
//       <button
//         className="slider__btn-prev"
//         onClick={(e) => {
//           e.preventDefault();
//           slidePrev();
//         }}
//       >
//         {"<"}
//       </button>
//     </div>
//   );
// }

// export default CustomCarousel;


// import React, { useState, useEffect, useRef } from "react";
// import "./custom.slider.css";

// function CustomCarousel({ children, interval = 5000 }) {
//   const [activeIndex, setActiveIndex] = useState(0);
//   const timeoutRef = useRef(null);

//   // Function to go to next slide
//   const slideNext = () => {
//     setActiveIndex((prev) => (prev + 1) % children.length);
//   };

//   // Function to go to previous slide
//   const slidePrev = () => {
//     setActiveIndex((prev) =>
//       prev === 0 ? children.length - 1 : prev - 1
//     );
//   };

//   // Auto slide effect
//   useEffect(() => {
//     resetTimer();
//     return () => clearTimeout(timeoutRef.current);
//   }, [activeIndex]);

//   const resetTimer = () => {
//     if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     timeoutRef.current = setTimeout(slideNext, interval);
//   };

//   // Pause on hover
//   const handleMouseEnter = () => clearTimeout(timeoutRef.current);
//   const handleMouseLeave = () => resetTimer();

//   return (
//     <div
//       className="container__slider"
//       onMouseEnter={handleMouseEnter}
//       onMouseLeave={handleMouseLeave}
//     >
//       {/* Slides */}
//       {children.map((item, index) => (
//         <div
//           key={index}
//           className={`slider__item ${index === activeIndex ? "active" : ""}`}
//         >
//           {item}
//         </div>
//       ))}

//       {/* Pagination dots */}
//       <div className="container__slider__links">
//         {children.map((_, index) => (
//           <button
//             key={index}
//             className={`container__slider__links-small ${
//               activeIndex === index ? "container__slider__links-small-active" : ""
//             }`}
//             onClick={() => setActiveIndex(index)}
//           />
//         ))}
//       </div>

//       {/* Prev / Next buttons */}
//       <button className="slider__btn-next" onClick={slideNext}>
//         {">"}
//       </button>
//       <button className="slider__btn-prev" onClick={slidePrev}>
//         {"<"}
//       </button>
//     </div>
//   );
// }

// export default CustomCarousel;



import React, { useState, useEffect, useRef } from "react";
import "./custom.slider.css";

function CustomCarousel({ children, interval = 5000 }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState("right"); // "right" or "left"
  const timeoutRef = useRef(null);

  const slideNext = () => {
    setDirection("right");
    setActiveIndex((prev) => (prev + 1) % children.length);
  };

  const slidePrev = () => {
    setDirection("left");
    setActiveIndex((prev) =>
      prev === 0 ? children.length - 1 : prev - 1
    );
  };

  useEffect(() => {
    resetTimer();
    return () => clearTimeout(timeoutRef.current);
  }, [activeIndex]);

  const resetTimer = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(slideNext, interval);
  };

  const handleMouseEnter = () => clearTimeout(timeoutRef.current);
  const handleMouseLeave = () => resetTimer();

  return (
    <div
      className="container__slider"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="slider-track"
        style={{
          transform: `translateX(-${activeIndex * 100}%)`,
          transition: `transform 0.6s ease-in-out`,
        }}
      >
        {children.map((item, index) => (
          <div className="slider__item" key={index}>
            {item}
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      <div className="container__slider__links">
        {children.map((_, index) => (
          <button
            key={index}
            className={`container__slider__links-small ${
              activeIndex === index ? "container__slider__links-small-active" : ""
            }`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>

      {/* Prev / Next Buttons */}
      <button className="slider__btn-next" onClick={slideNext}>
        {">"}
      </button>
      <button className="slider__btn-prev" onClick={slidePrev}>
        {"<"}
      </button>
    </div>
  );
}

export default CustomCarousel;
