// Docs page එකයි admin health check එකයි දෙකම මේ list එක පාවිච්චි කරනවා.
// (Upstream paths මෙතන නෑ - ඒවා lib/security.js එකේ server side විතරයි)

export const CATEGORIES = [
  {
    id: 'movies', name: 'Movies & TV', emoji: '🎬',
    groups: [
      { name: 'SinhalaSub', endpoints: [
        { name: 'SinhalaSub Search', path: '/v1/media/search', params: [{ name: 'q', defaultValue: 'spider' }] },
        { name: 'SinhalaSub Movie', path: '/v1/media/movie', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/movies/spider-man-2002-sinhala-subtitles/' }] },
        { name: 'SinhalaSub TV Show', path: '/v1/media/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
        { name: 'SinhalaSub Episode', path: '/v1/media/episode', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/episodes/game-of-thrones-s08e01/' }] },
        { name: 'SinhalaSub Download', path: '/v1/media/dl', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/links/dblodnfudz/' }] },
      ]},
      { name: 'CineSubz', endpoints: [
        { name: 'CineSubz Search', path: '/v1/cine/search', params: [{ name: 'q', defaultValue: 'spider' }] },
        { name: 'CineSubz Movie', path: '/v1/cine/movie', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/movies/spider-man-brand-new-day-2026-sinhala-subtitles/' }] },
        { name: 'CineSubz TV Show', path: '/v1/cine/tvshow', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
        { name: 'CineSubz Episode', path: '/v1/cine/episode', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/episodes/game-of-thrones-s01-e01/' }] },
        { name: 'CineSubz Download', path: '/v1/cine/dl', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/zt-links/okeb01c4os/' }] },
        { name: 'CineSubz Download v2', path: '/v1/cine/dl/v2', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/zt-links/okeb01c4os/' }, { name: 'quality', defaultValue: '480p' }] },
      ]},
      { name: 'LKSubs', endpoints: [
        { name: 'LKSubs Search', path: '/v1/lksubs/search', params: [{ name: 'q', defaultValue: 'game' }, { name: 'type', defaultValue: 'all' }] },
        { name: 'LKSubs Movie Info', path: '/v1/lksubs/info', params: [{ name: 'url', defaultValue: 'https://www.lksubs.com/movies/g-o-a-t-2026-sinhala-subtitles' }] },
        { name: 'LKSubs Download', path: '/v1/lksubs/dl', params: [{ name: 'url', defaultValue: 'https://www.lksubs.com/links/5l8tpqwhpr' }] },
      ]},
      { name: 'Subz.lk', endpoints: [
        { name: 'Subz.lk Search', path: '/v1/subzlk/search', params: [{ name: 'q', defaultValue: 'predator' }, { name: 'page', defaultValue: '1' }, { name: 'limit', defaultValue: '20' }] },
        { name: 'Subz.lk Latest', path: '/v1/subzlk/latest', params: [{ name: 'type', defaultValue: 'all' }, { name: 'page', defaultValue: '1' }, { name: 'limit', defaultValue: '20' }] },
        { name: 'Subz.lk Info', path: '/v1/subzlk/info', params: [{ name: 'url', defaultValue: 'https://subz.lk/the-predator-2018-sinhala-subtitle/' }] },
        { name: 'Subz.lk Subtitle Download', path: '/v1/subzlk/dl', params: [{ name: 'url', defaultValue: 'https://subz.lk/the-predator-2018-sinhala-subtitle/' }] },
      ]},
      { name: 'HelaSub', endpoints: [
        { name: 'HelaSub Search', path: '/v1/helasub/search', params: [{ name: 'q', defaultValue: 'cup' }, { name: 'page', defaultValue: '1' }] },
        { name: 'HelaSub Movie Info', path: '/v1/helasub/info', params: [{ name: 'url', defaultValue: 'https://helasub.com/movies/cup-2024-sinhala-subtitles/' }] },
        { name: 'HelaSub Download', path: '/v1/helasub/dl', params: [{ name: 'url', defaultValue: 'https://helasub.com/movies/cup-2024-sinhala-subtitles/' }, { name: 'quality', defaultValue: '720p' }, { name: 'index', defaultValue: '' }] },
      ]},
      { name: 'MovieBox', endpoints: [
        { name: 'MovieBox Search', path: '/v1/moviebox/search', params: [{ name: 'q', defaultValue: 'Avatar' }] },
        { name: 'MovieBox Details', path: '/v1/moviebox/details', params: [{ name: 'url', defaultValue: 'avatar-WLDIi21IUBa' }] },
        { name: 'MovieBox Trending', path: '/v1/moviebox/trending', params: [{ name: 'page', defaultValue: '1' }, { name: 'limit', defaultValue: '18' }] },
      ]},
      { name: 'Baiscope', endpoints: [
        { name: 'Baiscope Search', path: '/v1/baiscope/search', params: [{ name: 'q', defaultValue: 'spider' }, { name: 'type', defaultValue: 'all' }] },
        { name: 'Baiscope Movie Info', path: '/v1/baiscope/info', params: [{ name: 'url', defaultValue: 'https://www.baiscopewatch.com/movie/2e333ec6-b361-48d5-a5e4-003909340dd8' }] },
        { name: 'Baiscope TV Show', path: '/v1/baiscope/tvshow', params: [{ name: 'url', defaultValue: 'https://www.baiscopewatch.com/tv/76f45c41-ac2f-4c16-a308-25b6091a1c02' }] },
      ]},
      { name: 'Baiscopes.lk', endpoints: [
        { name: 'Baiscopes Latest', path: '/v1/baiscopes/latest', params: [{ name: 'type', defaultValue: 'all' }, { name: 'genre', defaultValue: '' }, { name: 'page', defaultValue: '1' }, { name: 'limit', defaultValue: '20' }] },
      ]},
      { name: 'Chithrapata', endpoints: [
        { name: 'Chithrapata Search', path: '/v1/chithrapata/search', params: [{ name: 'q', defaultValue: 'visionquest' }] },
        { name: 'Chithrapata Movie Info', path: '/v1/chithrapata/info', params: [{ name: 'url', defaultValue: 'https://chithrapata.lk/movies/spider-man-brand-new-day-2026-sinhala-subtitles/' }] },
        { name: 'Chithrapata TV Show', path: '/v1/chithrapata/tvshow', params: [{ name: 'url', defaultValue: 'https://chithrapata.lk/tvshows/visionquest-2026-sinhala-subtitles/' }] },
        { name: 'Chithrapata Episode', path: '/v1/chithrapata/episode', params: [{ name: 'url', defaultValue: 'https://chithrapata.lk/episodes/visionquest-1x8/' }] },
        { name: 'Chithrapata Download', path: '/v1/chithrapata/dl', params: [{ name: 'url', defaultValue: 'https://chithrapata.lk/episodes/visionquest-1x8/' }, { name: 'quality', defaultValue: '' }, { name: 'server', defaultValue: '' }] },
      ]},
      { name: 'CineVibes', endpoints: [
        { name: 'CineVibes Search', path: '/v1/vibes/search', params: [{ name: 'q', defaultValue: 'microstar' }] },
        { name: 'CineVibes Info', path: '/v1/vibes/info', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },
        { name: 'CineVibes TV Show', path: '/v1/vibes/tvshow', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/tv-show/the-legend-of-korra-2012' }] },
        { name: 'CineVibes Episode', path: '/v1/vibes/episode', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/episode/the-legend-of-korra-2012/1x1' }] },
        { name: 'CineVibes Download', path: '/v1/vibes/dl', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },
      ]},
    ],
  },
  {
    id: 'anime', name: 'Anime & Cartoons', emoji: '🐉',
    groups: [
      { name: 'AnimeHeaven', endpoints: [
        { name: 'Anime Search', path: '/v1/anime/search', params: [{ name: 'q', defaultValue: 'spider' }] },
        { name: 'Anime Info', path: '/v1/anime/info', params: [{ name: 'url', defaultValue: 'https://animeheaven.me/anime.php?hnqk1' }] },
        { name: 'Anime Episode Download', path: '/v1/anime/dl', params: [{ name: 'url', defaultValue: 'https://animeheaven.me/anime.php?hnqk1' }, { name: 'ep', defaultValue: '1' }] },
      ]},
      { name: 'PupilVideo (Sinhala Dubbed)', endpoints: [
        { name: 'PupilVideo Search', path: '/v1/pupilvideo/search', params: [{ name: 'query', defaultValue: 'croods' }] },
        { name: 'PupilVideo Info', path: '/v1/pupilvideo/info', params: [{ name: 'url', defaultValue: 'https://pupilvideo.blogspot.com/2026/10/the-croods-new-age-sinhala-dubbed.html' }] },
        { name: 'PupilVideo Download', path: '/v1/pupilvideo/dl', params: [{ name: 'url', defaultValue: 'https://pupilvideo.blogspot.com/2026/10/the-croods-new-age-sinhala-dubbed.html' }] },
      ]},
      { name: 'Sinhala Cartoons', endpoints: [
        { name: 'Cartoons Search', path: '/v1/cartoons/search', params: [{ name: 'q', defaultValue: 'ben' }] },
        { name: 'Cartoons Info', path: '/v1/cartoons/info', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
        { name: 'Cartoons TV Show', path: '/v1/cartoons/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/ben-10-omniverse-season-8/' }] },
        { name: 'Cartoons Download', path: '/v1/cartoons/dl', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
      ]},
    ],
  },
  {
    id: 'ai', name: 'AI Models', emoji: '🤖',
    groups: [
      { name: 'Chat AI', endpoints: [
        { name: 'AI Chat (OpenAI)', path: '/v1/ai/chat', params: [{ name: 'q', defaultValue: 'Hi' }] },
        { name: 'Google Gemini', path: '/v1/ai/gemini', params: [{ name: 'prompt', defaultValue: 'Explain an API in one sentence.' }] },
        { name: 'DeepSeek V4 Flash', path: '/v1/ai/deepseek', params: [{ name: 'text', defaultValue: 'Explain an API in one sentence.' }] },
      ]},
    ],
  },
  {
    id: 'downloaders', name: 'Downloaders', emoji: '📥',
    groups: [
      { name: 'YouTube', endpoints: [
        { name: 'YouTube Search', path: '/v1/yt/search', params: [{ name: 'q', defaultValue: 'sinhala song' }] },
        { name: 'YouTube MP3', path: '/v1/yt/mp3', params: [{ name: 'url', defaultValue: 'https://youtu.be/q3QcfUL3O2c' }] },
        { name: 'YouTube MP4', path: '/v1/yt/mp4', params: [{ name: 'url', defaultValue: 'https://youtu.be/rQ56DAQRhNs' }] },
      ]},
      { name: 'Social Media', endpoints: [
        { name: 'TikTok Download', path: '/v1/social/tiktok', params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
        { name: 'TikTok Search', path: '/v1/social/tiktok-search', params: [{ name: 'q', defaultValue: 'car' }] },
        { name: 'Instagram Download', path: '/v1/social/instagram', params: [{ name: 'url', defaultValue: 'https://www.instagram.com/reel/Dd83UpCNiGk/' }] },
        { name: 'Facebook Download', path: '/v1/social/fb', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/facebook/videos/10153231379946729/' }] },
      ]},
      { name: 'Cloud Storage', endpoints: [
        { name: 'Google Drive Download', path: '/v1/gdrive/dl', params: [{ name: 'url', defaultValue: 'https://drive.google.com/file/d/1LFiVn5LwBDCEkDBIXqIXx-lZAiyl_34_/view' }] },
        { name: 'MEGA Download', path: '/v1/mega/dl', params: [{ name: 'url', defaultValue: 'https://mega.nz/file/nmQRmRYS#iOrvUnBk5IAOfjQdyAtGokDO-oq2jIBTJWQjswRNCIE' }] },
      ]},
      { name: 'Telegram', endpoints: [
        { name: 'Telegram Post Info', path: '/v1/telegram/info', params: [{ name: 'url', defaultValue: 'https://t.me/dinkamovieslk/198' }] },
        { name: 'Telegram File Download', path: '/v1/telegram/dl', params: [{ name: 'url', defaultValue: 'https://t.me/dinkamovieslk/198' }] },
      ]},
    ],
  },
  {
    id: 'games', name: 'Games & Apps', emoji: '🎮',
    groups: [
      { name: 'FitGirl Repacks', endpoints: [
        { name: 'FitGirl Search', path: '/v1/fitgirl/search', params: [{ name: 'query', defaultValue: 'gta' }] },
        { name: 'FitGirl Game Info', path: '/v1/fitgirl/info', params: [{ name: 'url', defaultValue: 'https://fitgirl-repacks.site/flick/' }] },
        { name: 'FitGirl Download', path: '/v1/fitgirl/dl', comingSoon: true, params: [{ name: 'url', defaultValue: 'https://fitgirl-repacks.site/flick/' }] },
      ]},
      { name: 'AN1 Android Mods', endpoints: [
        { name: 'AN1 App Info', path: '/v1/an1/info', params: [{ name: 'url', defaultValue: 'https://an1.com/4683-subway-surfers-mod-apk-8.html' }] },
        { name: 'AN1 APK Download', path: '/v1/an1/dl', params: [{ name: 'url', defaultValue: 'https://an1.com/4683-subway-surfers-mod-apk-8.html' }] },
      ]},
    ],
  },
  {
    id: 'images', name: 'Wallpapers', emoji: '🖼️',
    groups: [
      { name: 'Unsplash 4K', endpoints: [
        { name: '4K Wallpaper Search', path: '/v1/unsplash/search', params: [
          { name: 'q', defaultValue: '4k wallpaper' },
          { name: 'page', defaultValue: '1' },
          { name: 'limit', defaultValue: '15' },
          { name: 'orientation', defaultValue: 'landscape' },
          { name: 'order_by', defaultValue: 'relevant' },
          { name: 'only_4k', defaultValue: 'true' },
        ] },
      ]},
    ],
  },
  {
    id: 'education', name: 'Education', emoji: '📚',
    groups: [
      { name: 'GovDoc Textbooks', endpoints: [
        { name: 'Textbook Search', path: '/v1/govdoc/search', params: [{ name: 'q', defaultValue: 'sinhala' }, { name: 'grade', defaultValue: '6' }, { name: 'limit', defaultValue: '10' }] },
        { name: 'Textbook Info', path: '/v1/govdoc/info', params: [{ name: 'url', defaultValue: 'https://govdoc.lk/grade-6-sinhala-second-language-text-book' }] },
        { name: 'Textbook PDF Download', path: '/v1/govdoc/dl', params: [{ name: 'url', defaultValue: 'https://govdoc.lk/grade-6-sinhala-second-language-text-book' }, { name: 'medium', defaultValue: 'sinhala' }] },
      ]},
      { name: 'Short Notes (O/L & A/L)', endpoints: [
        { name: 'Short Notes Search', path: '/v1/shortnote/search', params: [{ name: 'q', defaultValue: 'science' }, { name: 'level', defaultValue: 'all' }, { name: 'limit', defaultValue: '30' }] },
        { name: 'Short Notes Info', path: '/v1/shortnote/info', params: [{ name: 'url', defaultValue: 'https://shortnotesal.weebly.com/commerce-stream.html' }] },
        { name: 'Short Notes PDF Download', path: '/v1/shortnote/dl', params: [{ name: 'url', defaultValue: 'https://pastpapers.wiki/o-l-science-short-note-book/' }] },
      ]},
      { name: 'Pastpaper.lk', endpoints: [
        { name: 'Pastpaper.lk Search', path: '/v1/pastpaper-lk/search', params: [{ name: 'q', defaultValue: 'Ict' }] },
        { name: 'Pastpaper.lk Details + PDFs', path: '/v1/pastpaper-lk/details', params: [{ name: 'url', defaultValue: 'https://pastpaper.lk/a-l/advanced-level-ict-2019-past-paper/' }] },
      ]},
      { name: 'Past Papers', endpoints: [
        { name: 'Past Papers Search', path: '/v1/papers/search', params: [{ name: 'q', defaultValue: 'Ict' }] },
        { name: 'Past Papers Details + PDFs', path: '/v1/papers/dl', params: [{ name: 'url', defaultValue: 'https://pastpapers.wiki/2025-grade-11-ict-2nd-term-test-paper-north-western-province/' }] },
      ]},
    ],
  },
];

// 18+ category එක වෙනම තියෙන්නේ: home page, AI assistant, status page වල නොපේන්න.
// Admin on කළාම, 18+ confirm කරපු users ට docs eke විතරක් පේනවා.
export const ADULT_CATEGORY = {
  id: 'adult', name: '18+ Adult', emoji: '🔞', adult: true,
  groups: [
    { name: 'Pornhub', endpoints: [
      { name: 'Pornhub Search', path: '/v1/adult/search', params: [{ name: 'q', defaultValue: 'cute' }] },
      { name: 'Pornhub Video Details', path: '/v1/adult/info', params: [{ name: 'url', defaultValue: 'https://www.pornhub.com/view_video.php?viewkey=6a62168523f66' }] },
      { name: 'Pornhub Download', path: '/v1/adult/dl', params: [{ name: 'url', defaultValue: 'https://www.pornhub.com/view_video.php?viewkey=6a62168523f66' }] },
    ]},
  ],
};

// සරල list එකක් (category + group නමත් එක්ක)
export const ALL_ENDPOINTS = CATEGORIES.flatMap((c) =>
  c.groups.flatMap((g) => g.endpoints.map((e) => ({ ...e, category: c.id, categoryName: c.name, group: g.name })))
);
