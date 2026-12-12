"use client"
import React, { useState, useEffect } from 'react';

const MovieCard = () => {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `https://api.themoviedb.org/3/movie/1?api_key=38aeeca4594e24509d4bc250096ad9ca&language=bn-BD`
        );
        
        if (!response.ok) {
          throw new Error('মুভি লোড করতে সমস্যা হয়েছে');
        }
        
        const data = await response.json();
        setMovie(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchMovie()
  }, []);

  console.log(movie);

  if (loading) {
    return (
      <div className="movie-card loading">
        <div className="spinner"></div>
        <p>মুভি লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="movie-card error">
        <p>❌ {error}</p>
      </div>
    );
  }

  if (!movie) return null;

  return (
    <div className="movie-card">
      <div className="movie-poster">
        <img 
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/500x750?text=No+Image';
          }}
        />
        <div className="movie-rating">
          ⭐ {movie.vote_average.toFixed(1)}
        </div>
      </div>
      
      <div className="movie-info">
        <h2 className="movie-title">{movie.title}</h2>
        <p className="movie-tagline">{movie.tagline}</p>
        
        <div className="movie-meta">
          <span>📅 {movie.release_date}</span>
          <span>⏱️ {movie.runtime} মিনিট</span>
          <span>🗣️ {movie.original_language.toUpperCase()}</span>
        </div>

        <div className="movie-genres">
          {movie.genres && movie.genres.map((genre) => (
            <span key={genre.id} className="genre-tag">
              {genre.name}
            </span>
          ))}
        </div>

        <p className="movie-overview">{movie.overview}</p>

        {movie.homepage && (
          <a 
            href={movie.homepage} 
            target="_blank" 
            rel="noopener noreferrer"
            className="movie-link"
          >
            🌐 অফিশিয়াল ওয়েবসাইট
          </a>
        )}
      </div>
    </div>
  );
};

export default MovieCard;