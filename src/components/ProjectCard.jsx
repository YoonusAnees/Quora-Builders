import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Film, Images, MapPin, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProjectCard({
  image,
  title,
  location,
  category,
  description,
  slug,
  status = 'Completed',
  mediaCount = 0,
  hasVideo = false,
}) {
  const isOngoing = String(status).toLowerCase() === 'ongoing';
  const cardContent = (
    <motion.div
      layout // Smooth transitions during filtering
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      whileHover="hover"
      className="relative rounded-lg overflow-hidden h-[380px] bg-primary group shadow-md cursor-pointer w-full"
    >
      {/* Background Image */}
      <motion.img
        variants={{
          hover: { scale: 1.08, filter: "brightness(0.5)" }
        }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        src={image}
        alt={`Project ${title} in ${location} by Quora Builders`}
        className="w-full h-full object-cover select-none"
        loading="lazy"
      />

      {/* Default Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent z-10" />

      {/* Status & Media Chips */}
      <div className="absolute top-4 left-4 right-16 z-20 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm ${
            isOngoing
              ? 'bg-amber-400 text-[#07111f]'
              : 'bg-emerald-500/95 text-white'
          }`}
        >
          {isOngoing ? (
            <Clock className="h-3 w-3 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3 w-3 shrink-0" />
          )}
          <span>{isOngoing ? 'Ongoing' : 'Finished'}</span>
        </span>

        {(mediaCount > 1 || hasVideo) && (
          <div className="inline-flex items-center gap-1.5 bg-black/65 backdrop-blur-sm border border-white/15 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
            {hasVideo ? <Film className="h-3 w-3 text-accent" /> : <Images className="h-3 w-3 text-accent" />}
            <span>{hasVideo ? 'Photos & Video' : `${mediaCount} Photos`}</span>
          </div>
        )}
      </div>

      {/* Overlay Details */}
      <div className="absolute inset-0 z-20 p-6 flex flex-col justify-end text-white">
        <span className="text-accent uppercase tracking-widest text-xs font-extrabold mb-1">
          {category}
        </span>
        
        <h3 className="text-xl font-bold mb-1 tracking-tight leading-snug group-hover:text-accent transition-colors duration-300">
          {title}
        </h3>

        {/* Expandable/Sliding Description Details */}
        <motion.div
          variants={{
            hover: { height: "auto", opacity: 1, marginTop: "8px" }
          }}
          initial={{ height: 0, opacity: 0, marginTop: "0px" }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <p className="text-gray-300 text-xs leading-relaxed">
            {description}
          </p>
        </motion.div>

        {/* Location Row */}
        <div className="flex items-center space-x-1.5 text-gray-400 mt-2 text-xs">
          <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
          <span>{location}</span>
        </div>
      </div>

      {/* Zoom / View indicator */}
      <motion.div
        variants={{
          hover: { opacity: 1, scale: 1 }
        }}
        initial={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.3 }}
        className="absolute top-4 right-4 bg-accent p-2.5 rounded-full text-primary z-20 shadow-md"
      >
        <Plus className="h-5 w-5 stroke-[3]" />
      </motion.div>
    </motion.div>
  );

  if (slug) {
    return <Link to={`/projects/${slug}`} className="block w-full">{cardContent}</Link>;
  }

  return cardContent;
}
