import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  MapPin,
  Calendar,
  Star,
  Phone,
} from 'lucide-react';
import { servicesApi, projectsApi, testimonialsApi, articlesApi, categoriesApi } from '../api';
import type { Service, Project, Testimonial, Article } from '../types/models';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { Button } from '../components/ui/Button';
import { ServiceCard } from '../components/ui/ServiceCard';
import { StratumEdge } from '../components/ui/StratumEdge';
import { POLES } from '../data/poles';
import { getImageUrl, handleImageError, imageFitClass } from '../utils/image';
import { excerpt } from '../utils/text';

/*
  Coupe de forage : le tuyau part du bas du hero, puis suit le défilement.
  Sa pointe se place à cette hauteur de l'écran (0 = haut, 1 = bas).
*/
const DRILL_TIP_POSITION = 0.65;

export function HomePage() {
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [recentArticles, setRecentArticles] = useState<Article[]>([]);
  const [stats, setStats] = useState({
    projectsCount: 30,
    categoriesCount: 4,
    yearsWarranty: 10,
    responseHours: 48,
  });
  const sectionRef = useRef<HTMLElement>(null);
  const pipeRef = useRef<HTMLDivElement>(null);

  // Le tuyau descend avec le défilement, allume chaque couche, puis l'eau remonte
  useEffect(() => {
    const section = sectionRef.current;
    const pipe = pipeRef.current;
    if (!section || !pipe) return;

    const markers = Array.from(section.querySelectorAll<HTMLElement>('.bore-marker'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const { top } = pipe.getBoundingClientRect();
      const length = pipe.offsetHeight;
      const reached = window.innerHeight * DRILL_TIP_POSITION - top;
      const progress = reducedMotion ? 1 : Math.min(Math.max(reached / length, 0), 1);
      const tip = top + length * progress;

      pipe.style.transform = `scaleY(${progress})`;
      markers.forEach((marker) => {
        marker.classList.toggle('is-reached', marker.getBoundingClientRect().top <= tip);
      });
      if (progress === 1) pipe.classList.add('is-flowing');
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        const [servicesRes, projectsRes, testimonialsRes, articlesRes, categoriesRes, allProjectsRes] = await Promise.all([
          servicesApi.getFeatured().catch(() => ({ data: [] })),
          projectsApi.getFeatured().catch(() => ({ data: [] })),
          testimonialsApi.getFeatured().catch(() => ({ data: [] })),
          articlesApi.getPaginated({ per_page: 3 }).catch(() => ({ data: [] })),
          categoriesApi.getAll().catch(() => ({ data: [] })),
          projectsApi.getPaginated({ per_page: 1 }).catch(() => ({ meta: { total: 30 } })),
        ]);

        setFeaturedServices(servicesRes.data || []);
        setFeaturedProjects(projectsRes.data || []);
        setTestimonials(testimonialsRes.data || []);
        setRecentArticles(articlesRes.data || []);

        const totalProjects = (allProjectsRes as any)?.meta?.total;
        const totalCategories = (categoriesRes as any)?.data?.length;

        setStats({
          projectsCount: totalProjects && totalProjects > 30 ? totalProjects : 30,
          categoriesCount: totalCategories && totalCategories > 0 ? totalCategories : 4,
          yearsWarranty: 10,
          responseHours: 48,
        });
      } catch (err) {
        console.error('Error loading home data:', err);
      }
    }

    loadData();
  }, []);

  const keyFigures = [
    { value: stats.projectsCount, suffix: '+', label: 'projets livrés' },
    { value: stats.categoriesCount, suffix: '', label: 'pôles d\'expertise' },
    { value: stats.yearsWarranty, suffix: ' ans', label: 'de garantie' },
    { value: stats.responseHours, suffix: ' h', label: 'pour chiffrer votre projet' },
  ];

  return (
    <div className="relative w-full">
      {/* 1. HERO : le texte, puis l'unité de traitement sur son panneau blanc */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12 lg:items-center">
          <div className="hero-copy space-y-5">
            <h1 className="text-4xl sm:text-5xl xl:text-[clamp(3rem,4.2vw,4.5rem)] font-display font-extrabold tracking-tight leading-[1.04]">
              Bâtir l'avenir par l'eau, l'énergie et le génie civil
            </h1>

            <p className="text-lg text-slate-100 leading-relaxed max-w-prose">
              GREEN TECHNOLOGIES BTP déploie des solutions techniques de pointe en adduction d'eau
              potable, centrales solaires, agrotechnologies et construction durable pour les
              collectivités, entreprises et particuliers.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link to="/devis">
                <Button
                  variant="accent"
                  size="lg"
                  leftIcon={<FileText className="w-5 h-5" />}
                  className="w-full sm:w-auto font-bold"
                >
                  Demander un devis
                </Button>
              </Link>
              <Link to="/realisations">
                <Button variant="outline-dark" size="lg" className="w-full sm:w-auto font-bold">
                  Voir nos réalisations
                </Button>
              </Link>
            </div>
          </div>

          <div className="hero-visual w-full max-w-lg lg:max-w-none justify-self-center rounded-lg bg-white p-3 sm:p-4">
            <img
              src="/traitement-eau.webp"
              alt="Unité de traitement d'eau : filtres à sable quartz, charbon actif et résine, pompe haute pression et armoire de commande"
              width={1366}
              height={1151}
              fetchPriority="high"
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* 2. COUPE DE FORAGE : LES 4 PÔLES */}
      <section
        id="domaines"
        ref={sectionRef}
        aria-labelledby="domaines-titre"
        className="relative"
      >
        <h2 id="domaines-titre" className="sr-only">
          Nos 4 pôles d'expertise
        </h2>

        {/* Tuyau : descend de la surface jusqu'à la nappe */}
        <div ref={pipeRef} aria-hidden="true" className="bore-line">
          <div className="bore-water" />
        </div>

        {POLES.map((stratum, index) => (
          <div key={stratum.slug} className={`relative ${stratum.band}`}>
            {index === 0 ? (
              <StratumEdge color={stratum.edge} position="raised" />
            ) : (
              <StratumEdge color={POLES[index - 1].edge} />
            )}

            {/* Repère du pôle sur le tuyau */}
            <span aria-hidden="true" className="bore-marker" />

            <div className="md:grid md:grid-cols-[37%_1fr] py-12 lg:py-16 pl-7 pr-4 sm:pl-8 sm:pr-6 md:px-0">
              <div className="reveal md:pl-6 lg:pl-12 xl:pl-20 md:pr-4">
                <p className={`text-sm font-medium ${stratum.muted}`}>{stratum.layer}</p>
                <h3 className="text-[clamp(1.625rem,8.5vw,1.875rem)] md:text-[3vw] xl:text-4xl font-display font-extrabold tracking-tight mt-1">
                  {stratum.title}
                </h3>
              </div>

              <div className="reveal mt-4 md:mt-0 md:pl-10 lg:pl-14 md:pr-8 lg:pr-12 xl:pr-20 grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-10">
                <div>
                  <p className="text-lg leading-relaxed max-w-prose">{stratum.desc}</p>
                  <ul className={`mt-3 text-sm leading-relaxed ${stratum.muted}`}>
                    {stratum.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <Link
                    to={`/domaines/${stratum.slug}`}
                    className="group inline-flex items-center gap-2 mt-2 py-2 font-bold underline underline-offset-4"
                  >
                    <span>Découvrir ce pôle</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                  </Link>
                </div>

                <img
                  src={getImageUrl(stratum.image, stratum.slug)}
                  alt=""
                  loading="lazy"
                  onError={(e) => handleImageError(e, stratum.slug)}
                  className={`hidden lg:block w-full h-36 rounded-md ${
                    imageFitClass(stratum.image)
                  }`}
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* CHIFFRES CLÉS */}
      <section aria-label="Chiffres clés" className="bg-slate-900 text-white py-10">
        <dl className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {keyFigures.map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse">
              <dt className="text-sm text-slate-300 mt-0.5">{figure.label}</dt>
              <dd className="text-2xl sm:text-3xl font-display font-extrabold">
                <AnimatedCounter end={figure.value} suffix={figure.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 3. SERVICES PHARES */}
      {featuredServices.length > 0 && (
        <section id="services" className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <h2 className="text-3xl sm:text-4xl text-slate-900 font-display font-extrabold tracking-tight">
                  Nos prestations les plus demandées
                </h2>
                <p className="text-lg text-slate-600 max-w-prose">
                  Chaque solution est dimensionnée par nos ingénieurs pour votre site.
                </p>
              </div>
              <Link to="/services">
                <Button variant="outline" size="md">
                  Voir tous les services
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredServices.map((service) => (
                <ServiceCard key={service.id} service={service} categoryName={service.category?.name} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. RÉALISATIONS PHARES */}
      {featuredProjects.length > 0 && (
        <section id="realisations" className="py-20 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <h2 className="text-3xl sm:text-4xl text-white font-display font-extrabold tracking-tight">
                  Nos réalisations sur le terrain
                </h2>
                <p className="text-lg text-slate-300 max-w-prose">
                  Des chantiers livrés à travers la Côte d'Ivoire.
                </p>
              </div>
              <Link to="/realisations">
                <Button variant="outline-dark" size="md">
                  Voir tous les projets
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {featuredProjects.map((project, index) => (
                <article key={project.id} className={`reveal ${index === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}`}>
                  <img
                    src={getImageUrl((project as any).image_url || project.image, project.category?.slug || project.slug, project.slug || project.id || project.title)}
                    alt={project.title}
                    loading="lazy"
                    className={`w-full object-cover rounded-md bg-slate-800 ${index === 0 ? 'h-56 lg:h-[420px]' : 'h-48'}`}
                    onError={(e) => handleImageError(e, project.category?.slug || project.slug, project.slug || project.id || project.title)}
                  />

                  <div className="mt-4">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300 mb-1.5">
                      <span>{project.category?.name || 'Projet'}</span>
                      {project.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-orange-400" />
                          {project.location}
                        </span>
                      )}
                      {project.completion_date && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {new Date(project.completion_date).getFullYear()}
                        </span>
                      )}
                    </div>

                    <h3 className={`font-display font-bold text-white leading-snug mb-2 ${index === 0 ? 'text-2xl lg:text-3xl' : 'text-xl'}`}>
                      <Link to={`/realisations/${project.slug}`} className="hover:underline underline-offset-4">
                        {project.title}
                      </Link>
                    </h3>

                    <p className="text-slate-300 line-clamp-4 leading-relaxed max-w-prose text-justify hyphens-auto">
                      {excerpt(project.description, 180)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. TÉMOIGNAGES */}
      {testimonials.length > 0 && (
        <section id="temoignages" className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl text-slate-900 font-display font-extrabold tracking-tight mb-10">
              Ce que disent nos clients
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {testimonials.map((t) => (
                <figure key={t.id} className="reveal flex flex-col justify-between border-t-2 border-emerald-600 pt-5">
                  <div>
                    <div
                      className="flex items-center gap-1 text-orange-500 mb-3"
                      role="img"
                      aria-label={`Note : ${t.rating || 5} sur 5`}
                    >
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-lg text-slate-800 leading-relaxed mb-5">
                      {t.content}
                    </blockquote>
                  </div>

                  <figcaption>
                    <p className="font-bold text-slate-900">{t.author_name}</p>
                    <p className="text-sm text-slate-600">
                      {t.author_role}
                      {t.company ? `, ${t.company}` : ''}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. ACTUALITÉS & PUBLICATIONS */}
      {recentArticles.length > 0 && (
        <section id="actualites" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div className="space-y-2">
                <h2 className="text-3xl sm:text-4xl text-slate-900 font-display font-extrabold tracking-tight">
                  Dernières publications
                </h2>
                <p className="text-lg text-slate-600 max-w-prose">
                  Les retours techniques de nos équipes.
                </p>
              </div>
              <Link to="/actualites">
                <Button variant="outline" size="md">
                  Voir tous les articles
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentArticles.map((art) => (
                <article key={art.id} className="reveal">
                  <img
                    src={getImageUrl(art.cover_image, art.category?.slug || art.category?.name, art.slug || art.id || art.title)}
                    alt={art.title}
                    loading="lazy"
                    className="h-48 w-full object-cover rounded-md bg-slate-100"
                    onError={(e) => handleImageError(e, art.category?.slug || art.category?.name, art.slug || art.id || art.title)}
                  />

                  <div className="mt-4">
                    <div className="flex flex-wrap items-center gap-x-4 text-sm text-slate-500 mb-1.5">
                      {art.category?.name && <span>{art.category.name}</span>}
                      {art.published_at && (
                        <span>{new Date(art.published_at).toLocaleDateString('fr-FR')}</span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 font-display mb-2 line-clamp-2">
                      <Link to={`/actualites/${art.slug}`} className="hover:underline underline-offset-4">
                        {art.title}
                      </Link>
                    </h3>

                    <p className="text-slate-600 leading-relaxed line-clamp-3 text-justify hyphens-auto">
                      {excerpt(art.excerpt || art.content, 75)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. APPEL À L'ACTION */}
      <section className="bg-orange-400 text-slate-950 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
              Vous avez un projet en Côte d'Ivoire ?
            </h2>
            <p className="text-lg max-w-prose leading-relaxed">
              Envoyez-nous votre cahier des charges. Vous recevez une proposition technique et
              financière sous 48 h, sans frais.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link to="/devis">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto font-bold">
                Demander un devis
              </Button>
            </Link>
            <a
              href="tel:+2252722584016"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-md border border-slate-950 font-bold hover:bg-orange-300 transition-colors"
            >
              <Phone className="w-5 h-5" />
              <span>Appeler le +225 27 22 58 40 16</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
