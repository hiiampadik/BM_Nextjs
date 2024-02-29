import styles from './GalleryBlock.module.scss'
import Figure from './Figure'
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Scrollbar } from "swiper";
import { useRef, useState, useEffect } from "react";

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import "swiper/css/scrollbar";




export default function GalleryBlock(props) {

  const navigationPrevRef = useRef(null)
  const navigationNextRef = useRef(null)


  return (

    <div className={styles.gallery}>
      <Swiper
        pagination={{
          type: "fraction",
        }}
        loop={true}
        navigation={{
          prevEl: navigationPrevRef.current,
          nextEl: navigationNextRef.current,
        }}
        modules={[Pagination, Navigation, Scrollbar]}
        onBeforeInit={(swiper) => {
          swiper.params.navigation.prevEl = navigationPrevRef.current;
          swiper.params.navigation.nextEl = navigationNextRef.current;
        }}
        className={styles.customNavigation}
      >
        {props.images?.map((el, index) => {
          return (
            <SwiperSlide key={index} className={styles.swiperSlide}>
              <Figure image={el.asset} alt={"Publication Photo"} width={'100%'} height={'600'}/>
            </SwiperSlide>
          )
        })}
        {props.arrows ?
          <>
            <button className={`${styles.swiperButtonPrev} ${styles.swiperButton}`} ref={navigationPrevRef}></button>
            <button className={`${styles.swiperButtonNext} ${styles.swiperButton}`} ref={navigationNextRef}></button>
          </>
          :
          <>
            <button className={styles.swiperButtonPrevWide} ref={navigationPrevRef}></button>
            <button className={styles.swiperButtonNextWide} ref={navigationNextRef}></button>
          </>

        }
      </Swiper>
    </div>
  )
}

