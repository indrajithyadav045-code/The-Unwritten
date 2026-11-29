import React from 'react';
import { Link } from 'react-router-dom';
import { Author } from '../../types';
import { Twitter, Mail, Globe, Linkedin, Github, Instagram, ExternalLink } from 'lucide-react';

interface AuthorCardProps {
  author: Author;
}

export const AuthorCard: React.FC<AuthorCardProps> = ({ author }) => {
  return (
    <div className="p-6 md:p-8 bg-white border border-editorial-border rounded-sm my-8">
      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
        <img
          src={author.avatar}
          alt={author.name}
          className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover object-[center_20%] border border-editorial-border flex-shrink-0"
        />
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between">
            <div className="text-[11px] uppercase tracking-widest text-editorial-muted font-sans font-semibold">
              About the Author
            </div>
            {author.isFounder && (
              <Link
                to="/founder"
                className="text-[10px] uppercase font-sans font-semibold px-2 py-0.5 bg-editorial-dark text-parchment-50 rounded-sm hover:bg-editorial-accent transition-colors"
              >
                Founder Profile
              </Link>
            )}
          </div>

          <h4 className="font-serif text-xl md:text-2xl text-editorial-dark font-medium">
            {author.name}
          </h4>
          <p className="text-xs text-editorial-accent font-sans font-medium">
            {author.role}
          </p>
          <p className="font-sans text-xs md:text-sm text-editorial-muted leading-relaxed pt-1">
            {author.bio}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-editorial-muted text-xs font-sans">
            {author.website && (
              <a
                href={author.website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-editorial-dark inline-flex items-center gap-1 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Portfolio</span>
              </a>
            )}
            {author.linkedin && (
              <a
                href={author.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-editorial-dark inline-flex items-center gap-1 transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />
                <span>LinkedIn</span>
              </a>
            )}
            {author.github && (
              <a
                href={author.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-editorial-dark inline-flex items-center gap-1 transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
            {author.instagram && (
              <a
                href={author.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-editorial-dark inline-flex items-center gap-1 transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#E4405F]" />
                <span>Instagram</span>
              </a>
            )}
            {author.email && (
              <a
                href={`mailto:${author.email}`}
                className="hover:text-editorial-dark inline-flex items-center gap-1 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Contact</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
