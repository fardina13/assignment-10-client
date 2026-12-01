import AboutSection from "@/components/home/AboutSection";
import HeroBanner from "@/components/home/HeroBanner";
import InstagramGallery from "@/components/home/InstagramGallery";
import FeaturedRecipes from "@/components/home/FeaturedRecipes";
import PopularRecipes from "@/components/home/PopularRecipes";

export default function Home() {
    return (
        <div className="w-full">
            <HeroBanner />
            <AboutSection />
            <FeaturedRecipes />
            <PopularRecipes />
            <InstagramGallery />
        </div>
    );
}