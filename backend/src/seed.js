import { hashPassword } from './security.js';

export function buildInitialData() {
  const camillePwd = hashPassword('SoFly@Demo2026!');
  const adminPwd = hashPassword('SoFly@Admin2026!');

  const users = [
    {
      id: 'usr-camille',
      nom: 'Dupont',
      prenom: 'Camille',
      pseudo: 'camille.d',
      email: 'camille.dupont@example.com',
      dob: '1996-06-14',
      plan: 'standard',
      role: 'user',
      avatar: '/assets/avatar-camille.jpg',
      password_hash: camillePwd.hash,
      password_salt: camillePwd.salt,
      created_at: new Date().toISOString()
    },
    {
      id: 'usr-admin',
      nom: 'Admin',
      prenom: 'SoFly',
      pseudo: 'admin.sofly',
      email: 'admin@sofly.example',
      dob: '1990-01-01',
      plan: 'ultra',
      role: 'admin',
      avatar: '/assets/avatar-astro.jpg',
      password_hash: adminPwd.hash,
      password_salt: adminPwd.salt,
      created_at: new Date().toISOString()
    }
  ];

  // Catalogue de démonstration avec de vraies sources vidéo légales (Creative Commons / Blender Open Movies)
  const media = [
    {
      id: 'sf-1',
      tmdb_id: null,
      media_type: 'movie',
      title: 'NUIT BLANCHE',
      genre: 'Thriller',
      year: '2026',
      duration: '12 min (CC)',
      rating: 8.7,
      poster: '/assets/nuit-blanche.jpg',
      backdrop: '/assets/nuit-blanche.jpg',
      overview: 'Sous une pluie battante dans les rues de Paris, une inspectrice dispose de six heures pour démasquer un réseau d’espionnage avant l’aube. (Démo lecture complète : Tears of Steel — Creative Commons).',
      youtube_key: 'YoHD9XEInc0',
      badge: { text: 'TOP 1', style: 'red' },
      is_upcoming: false,
      cast: ['Claire Moreau', 'Lucas Verner', 'Nadia Slimani'],
      sources: [
        {
          id: 'src-sf1-vo',
          episode_num: null,
          label: 'Lecteur 1 · Full HD (CC)',
          lang: 'VO',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
        },
        {
          id: 'src-sf1-vostfr',
          episode_num: null,
          label: 'Lecteur 2 · Secours',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
        },
        {
          id: 'src-sf1-yt',
          episode_num: null,
          label: 'Bande-annonce YouTube',
          lang: 'VF',
          stream_type: 'youtube',
          stream_url: 'YoHD9XEInc0'
        }
      ]
    },
    {
      id: 'sf-2',
      tmdb_id: null,
      media_type: 'movie',
      title: 'AU-DELÀ',
      genre: 'Science-fiction',
      year: '2026',
      duration: '12 min (CC)',
      rating: 9.1,
      poster: '/assets/au-dela.jpg',
      backdrop: '/assets/hero.jpg',
      overview: 'Lorsqu’une éclipse pourpre révèle une planète inconnue en orbite terrestre, l’équipage de la mission SoFly-9 franchit la frontière du temps. (Démo lecture complète : Tears of Steel — Creative Commons).',
      youtube_key: 'zSWdZVtXT7E',
      badge: { text: 'COMPLET', style: 'dark' },
      is_upcoming: false,
      cast: ['Éléna Vance', 'Marcus Kael', 'Sora Takahashi'],
      sources: [
        {
          id: 'src-sf2-vf',
          episode_num: null,
          label: 'Lecteur 1 · 1080p (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
        },
        {
          id: 'src-sf2-yt',
          episode_num: null,
          label: 'Bande-annonce YouTube',
          lang: 'VF',
          stream_type: 'youtube',
          stream_url: 'zSWdZVtXT7E'
        }
      ]
    },
    {
      id: 'sf-3',
      tmdb_id: null,
      media_type: 'tv',
      title: 'LES JOURS DORÉS',
      genre: 'Drame',
      year: '2026',
      duration: '1 saison · 3 ép.',
      rating: 8.4,
      poster: '/assets/les-jours-dores.jpg',
      backdrop: '/assets/les-jours-dores.jpg',
      overview: 'Sur la côte méditerranéenne, deux familles liées par un secret estival voient leurs certitudes vaciller à l’heure où les vérités refont surface.',
      youtube_key: '66TuSJo4dZM',
      badge: { text: 'NOUVEAU', style: 'dark' },
      is_upcoming: false,
      cast: ['Camille Laurent', 'Matteo Conti', 'Sofia Rinaldi'],
      sources: [
        {
          id: 'src-sf3-e1',
          episode_num: 1,
          episode_title: 'La terrasse sur la mer',
          episode_duration: '10 min',
          episode_summary: 'Un retour inattendu bouleverse l’équilibre d’un été promis à la tranquillité.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
        },
        {
          id: 'src-sf3-e2',
          episode_num: 2,
          episode_title: 'Les lettres d’ambre',
          episode_duration: '14 min',
          episode_summary: 'Camille découvre une correspondance oubliée dans la villa familiale.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
        },
        {
          id: 'src-sf3-e3',
          episode_num: 3,
          episode_title: 'Crépuscule à Amalfi',
          episode_duration: '11 min',
          episode_summary: 'Les alliances se nouent lors d’un dîner sous haute tension.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VO',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
        }
      ]
    },
    {
      id: 'sf-4',
      tmdb_id: null,
      media_type: 'movie',
      title: 'DERNIER VIRAGE',
      genre: 'Action',
      year: '2026',
      duration: '14 min (CC)',
      rating: 8.2,
      poster: '/assets/dernier-virage.jpg',
      backdrop: '/assets/dernier-virage.jpg',
      overview: 'Dans un Tokyo nocturne saturé de néons, un ancien pilote clandestin accepte une ultime course pour sauver sa sœur.',
      youtube_key: 'EXeTwQWrcwY',
      badge: null,
      is_upcoming: false,
      cast: ['Kenji Sato', 'Léa Deschamps', 'Devon Brooks'],
      sources: [
        {
          id: 'src-sf4-1',
          episode_num: null,
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VO',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
        },
        {
          id: 'src-sf4-yt',
          episode_num: null,
          label: 'Bande-annonce YouTube',
          lang: 'VF',
          stream_type: 'youtube',
          stream_url: 'EXeTwQWrcwY'
        }
      ]
    },
    {
      id: 'sf-5',
      tmdb_id: null,
      media_type: 'tv',
      title: 'LES OUBLIÉS',
      genre: 'Mystère',
      year: '2025',
      duration: '1 saison · 2 ép.',
      rating: 8.6,
      poster: '/assets/les-oublies.jpg',
      backdrop: '/assets/les-oublies.jpg',
      overview: 'Au cœur d’une forêt boréale coupée du monde, un enquêteur retrouve un chalet intact où le temps semble s’être figé vingt ans plus tôt.',
      youtube_key: 'KPLWWIOCOOQ',
      badge: null,
      is_upcoming: false,
      cast: ['Thomas Girard', 'Inès Delacroix', 'Victor Holm'],
      sources: [
        {
          id: 'src-sf5-e1',
          episode_num: 1,
          episode_title: 'Lisière de brume',
          episode_duration: '11 min',
          episode_summary: 'L’arrivée au chalet révèle des traces de pas vieilles de quelques minutes.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
        },
        {
          id: 'src-sf5-e2',
          episode_num: 2,
          episode_title: 'Fréquence morte',
          episode_duration: '12 min',
          episode_summary: 'Les enregistrements radio captent une voix familière venue du passé.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
        }
      ]
    },
    {
      id: 'sf-6',
      tmdb_id: null,
      media_type: 'movie',
      title: 'ÉCUME',
      genre: 'Aventure',
      year: '2025',
      duration: '14 min (CC)',
      rating: 8.0,
      poster: '/assets/ecume.jpg',
      backdrop: '/assets/ecume.jpg',
      overview: 'Face aux houles géantes de l’Atlantique Nord, un surfeur solitaire affronte ses démons pour dompter la vague mythique.',
      youtube_key: 'm8e-FF8MsqU',
      badge: null,
      is_upcoming: false,
      cast: ['Hugo Mercier', 'Maëva Kofi', 'Liam O’Connor'],
      sources: [
        {
          id: 'src-sf6-1',
          episode_num: null,
          label: 'Lecteur 1 · Full HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
        }
      ]
    },
    {
      id: 'sf-7',
      tmdb_id: null,
      media_type: 'tv',
      title: 'DYNASTIE',
      genre: 'Drame',
      year: '2026',
      duration: '1 saison · 2 ép.',
      rating: 8.8,
      poster: '/assets/dynastie.jpg',
      backdrop: '/assets/dynastie.jpg',
      overview: 'Dans les salons feutrés d’un empire éditorial parisien, la succession déclenche une guerre d’influence impitoyable.',
      youtube_key: 'TcMBFSGVi1c',
      badge: null,
      is_upcoming: false,
      cast: ['Hélène Valmont', 'Arthur Beauchamp', 'Chloé Martin'],
      sources: [
        {
          id: 'src-sf7-e1',
          episode_num: 1,
          episode_title: 'Le testament de velours',
          episode_duration: '10 min',
          episode_summary: 'La lecture d’une clause secrète redistribue tout le pouvoir.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
        },
        {
          id: 'src-sf7-e2',
          episode_num: 2,
          episode_title: 'Chambre haute',
          episode_duration: '12 min',
          episode_summary: 'Hélène prépare sa contre-offensive avant le conseil d’administration.',
          label: 'Lecteur 1 · HD (CC)',
          lang: 'VOSTFR',
          stream_type: 'mp4',
          stream_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
        }
      ]
    },
    {
      id: 'sf-8',
      tmdb_id: null,
      media_type: 'movie',
      title: 'HORIZON ROUGE',
      genre: 'Science-fiction',
      year: '2026',
      duration: '2h 18min',
      rating: 8.9,
      poster: '/assets/horizon-rouge.jpg',
      backdrop: '/assets/horizon-rouge.jpg',
      overview: 'Isolé sur les dunes martiennes après une tempête solaire, un botaniste doit traverser trois mille kilomètres pour rejoindre la capsule de retour.',
      youtube_key: 'ej3ioOneTy8',
      badge: { text: 'Sortie le 15/12/2026', style: 'dark' },
      is_upcoming: true,
      cast: ['Noah Sterling', 'Aïcha Diallo', 'Pauline Roy'],
      sources: [
        {
          id: 'src-sf8-yt',
          episode_num: null,
          label: 'Bande-annonce YouTube',
          lang: 'VF',
          stream_type: 'youtube',
          stream_url: 'ej3ioOneTy8'
        }
      ]
    }
  ];

  return {
    users,
    sessions: [],
    media,
    watchlist: {
      'usr-camille': ['sf-1', 'sf-2', 'sf-3', 'sf-4', 'sf-5', 'sf-6', 'sf-7', 'sf-8']
    },
    progress: {
      'usr-camille': {
        'sf-2': { episode_num: 1, position_seconds: 124, duration_seconds: 734, updated_at: new Date().toISOString() }
      }
    }
  };
}
