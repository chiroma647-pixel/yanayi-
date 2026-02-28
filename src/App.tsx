import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cloud, 
  CloudRain, 
  Sun, 
  Wind, 
  Droplets, 
  Search, 
  MapPin, 
  Thermometer, 
  ExternalLink,
  Snowflake,
  CloudLightning,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { countries } from './data/locations';
import { fetchWeather, WeatherData } from './services/weatherService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [selectedCity, setSelectedCity] = useState(countries[0].cities[0]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchWeather = async (city: string, country: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(city, country);
      setWeather(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchWeather(selectedCity, selectedCountry.name);
  }, [selectedCity, selectedCountry]);

  const weatherIcon = useMemo(() => {
    if (!weather) return <Sun className="w-12 h-12 text-yellow-500" />;
    const condition = weather.condition.toLowerCase();
    if (condition.includes('sunny') || condition.includes('clear')) return <Sun className="w-12 h-12 text-yellow-500" />;
    if (condition.includes('cloudy') || condition.includes('partly')) return <Cloud className="w-12 h-12 text-slate-400" />;
    if (condition.includes('rain') || condition.includes('drizzle')) return <CloudRain className="w-12 h-12 text-blue-400" />;
    if (condition.includes('snow')) return <Snowflake className="w-12 h-12 text-blue-200" />;
    if (condition.includes('storm') || condition.includes('thunder')) return <CloudLightning className="w-12 h-12 text-purple-500" />;
    return <Cloud className="w-12 h-12 text-slate-400" />;
  }, [weather]);

  const bgGradient = useMemo(() => {
    if (!weather) return 'weather-gradient-sunny';
    const condition = weather.condition.toLowerCase();
    if (condition.includes('sunny') || condition.includes('clear')) return 'weather-gradient-sunny';
    if (condition.includes('cloudy') || condition.includes('partly')) return 'weather-gradient-cloudy';
    if (condition.includes('rain') || condition.includes('drizzle')) return 'weather-gradient-rainy';
    return 'weather-gradient-sunny';
  }, [weather]);

  return (
    <div className={cn("min-h-screen transition-all duration-1000 p-4 md:p-8 flex flex-col items-center", bgGradient)}>
      <header className="w-full max-w-4xl mb-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white rounded-2xl shadow-sm">
            <Sun className="w-8 h-8 text-amber-500" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">yanayiApp</h1>
        </div>

        <div className="flex flex-wrap justify-center gap-4 bg-white/40 p-2 rounded-2xl backdrop-blur-sm border border-white/20">
          <div className="flex flex-col">
            <label className="text-[10px] uppercase tracking-wider font-bold text-stone-500 ml-2 mb-1">Country</label>
            <select 
              className="bg-white border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-amber-500 outline-none cursor-pointer min-w-[160px]"
              value={selectedCountry.name}
              onChange={(e) => {
                const country = countries.find(c => c.name === e.target.value)!;
                setSelectedCountry(country);
                setSelectedCity(country.cities[0]);
              }}
            >
              {countries.map(c => (
                <option key={c.code} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] uppercase tracking-wider font-bold text-stone-500 ml-2 mb-1">City</label>
            <select 
              className="bg-white border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-amber-500 outline-none cursor-pointer min-w-[160px]"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
            >
              {selectedCountry.cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Weather Card */}
        <section className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card rounded-[32px] p-12 flex flex-col items-center justify-center min-h-[400px]"
              >
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-4" />
                <p className="text-stone-500 font-medium">Fetching global weather data...</p>
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card rounded-[32px] p-12 flex flex-col items-center justify-center min-h-[400px]"
              >
                <p className="text-red-500 font-medium mb-4">{error}</p>
                <button 
                  onClick={() => handleFetchWeather(selectedCity, selectedCountry.name)}
                  className="px-6 py-2 bg-stone-900 text-white rounded-full hover:bg-stone-800 transition-colors"
                >
                  Retry
                </button>
              </motion.div>
            ) : weather ? (
              <motion.div 
                key="weather"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="glass-card rounded-[32px] overflow-hidden"
              >
                <div className="p-8 md:p-12">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <div className="flex items-center gap-2 text-stone-500 mb-1">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm font-medium uppercase tracking-widest">{selectedCountry.name}</span>
                      </div>
                      <h2 className="text-5xl font-bold text-stone-900">{selectedCity}</h2>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="text-stone-500 text-sm font-medium mb-1">Current Condition</div>
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-semibold text-stone-800">{weather.condition}</span>
                        {weatherIcon}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    <div className="flex flex-col items-center p-6 bg-white/40 rounded-3xl border border-white/20">
                      <Thermometer className="w-6 h-6 text-amber-600 mb-3" />
                      <span className="text-3xl font-bold text-stone-900">{weather.temperature}</span>
                      <span className="text-xs font-bold text-stone-400 uppercase tracking-wider mt-1">Temperature</span>
                    </div>
                    <div className="flex flex-col items-center p-6 bg-white/40 rounded-3xl border border-white/20">
                      <Droplets className="w-6 h-6 text-blue-600 mb-3" />
                      <span className="text-3xl font-bold text-stone-900">{weather.humidity}</span>
                      <span className="text-xs font-bold text-stone-400 uppercase tracking-wider mt-1">Humidity</span>
                    </div>
                    <div className="flex flex-col items-center p-6 bg-white/40 rounded-3xl border border-white/20">
                      <Wind className="w-6 h-6 text-emerald-600 mb-3" />
                      <span className="text-3xl font-bold text-stone-900">{weather.windSpeed}</span>
                      <span className="text-xs font-bold text-stone-400 uppercase tracking-wider mt-1">Wind Speed</span>
                    </div>
                  </div>

                  <div className="p-6 bg-stone-900/5 rounded-3xl border border-stone-900/5">
                    <p className="text-stone-700 leading-relaxed italic">
                      "{weather.description}"
                    </p>
                  </div>
                </div>

                {/* Grounding Sources */}
                {weather.sources.length > 0 && (
                  <div className="bg-white/30 px-8 py-4 border-t border-white/20 flex flex-wrap items-center gap-4">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Sources:</span>
                    {weather.sources.map((source, i) => (
                      <a 
                        key={i} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-stone-600 hover:text-amber-600 flex items-center gap-1 transition-colors"
                      >
                        {source.title} <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        {/* Sidebar: Forecast & Extra Info */}
        <aside className="space-y-6">
          <section className="glass-card rounded-[32px] p-8">
            <h3 className="text-lg font-bold text-stone-900 mb-6 flex items-center gap-2">
              <ChevronRight className="w-5 h-5 text-amber-500" />
              3-Day Forecast
            </h3>
            <div className="space-y-4">
              {weather?.forecast.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white/40 rounded-2xl border border-white/20">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-stone-900">{f.day}</span>
                    <span className="text-xs text-stone-500">{f.condition}</span>
                  </div>
                  <span className="text-lg font-bold text-stone-800">{f.temp}</span>
                </div>
              ))}
              {!weather && !loading && (
                <div className="text-center py-8 text-stone-400 text-sm">
                  Select a city to see the forecast
                </div>
              )}
            </div>
          </section>

          <section className="glass-card rounded-[32px] p-8 bg-stone-900 text-white">
            <h3 className="text-lg font-bold mb-4">Weather Tip</h3>
            <p className="text-sm text-stone-400 leading-relaxed">
              {weather?.condition.toLowerCase().includes('rain') 
                ? "It's rainy out there! Don't forget your umbrella and stay dry."
                : weather?.condition.toLowerCase().includes('sunny')
                ? "Perfect day for a walk! Wear some sunscreen and enjoy the sun."
                : "Check the local conditions before heading out for any long trips."}
            </p>
          </section>
        </aside>
      </main>

      <footer className="mt-auto py-8 text-stone-400 text-xs font-medium uppercase tracking-widest">
        Powered by Gemini AI & Google Search Grounding
      </footer>
    </div>
  );
}
