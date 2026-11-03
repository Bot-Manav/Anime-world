<?php
// The catalog. 'fx' is the live page effect played on card click.
// 'video' => true means assets/fx/<slug>.mp4 exists and plays under that effect.
function anime_catalog(): array
{
    $a = function (string $slug, string $title, string $genres, string $fx, string $color, bool $video = false): array {
        return ['slug' => $slug, 'title' => $title, 'genres' => $genres, 'fx' => $fx, 'color' => $color, 'video' => $video];
    };
    return [
        'Action' => [
            $a('attack-on-titan', 'Attack on Titan', 'Action, Drama', 'shake', '#c9b79c', true),
            $a('demon-slayer', 'Demon Slayer', 'Action, Fantasy', 'slash', '#4cc3ff'),
            $a('my-hero-academia', 'My Hero Academia', 'Action, Superpower', 'flash', '#ffd23f'),
            $a('tokyo-revengers', 'Tokyo Revengers', 'Action, Thriller', 'glitch', '#ff3b3b'),
            $a('bleach', 'Bleach', 'Action, Supernatural', 'slash', '#e0262a'),
            $a('jujutsu-kaisen', 'Jujutsu Kaisen', 'Action, Dark Fantasy', 'invert', '#7b3cff'),
            $a('naruto', 'Naruto', 'Action, Ninja', 'rings', '#3aa8ff'),
        ],
        'Adventure' => [
            $a('one-piece', 'One Piece', 'Adventure, Fantasy', 'spray', '#ffffff', true),
            $a('dragon-ball', 'Dragon Ball', 'Adventure, Action', 'flash', '#bfe3ff', true),
            $a('hunter-x-hunter', 'Hunter x Hunter', 'Adventure, Shounen', 'rings', '#55e08a'),
            $a('sword-art-online', 'Sword Art Online', 'Adventure, Sci-Fi', 'scan', '#7be0ff'),
            $a('magi', 'Magi', 'Adventure, Fantasy', 'petals', '#ffd24a'),
        ],
        'Thriller' => [
            $a('death-note', 'Death Note', 'Mystery, Thriller', 'vignette', '#a0141c', true),
            $a('monster', 'Monster', 'Psychological, Thriller', 'vignette', '#6b0f12'),
            $a('paranoia-agent', 'Paranoia Agent', 'Thriller, Mystery', 'warp', '#d9a21a'),
            $a('tokyo-ghoul', 'Tokyo Ghoul', 'Thriller, Horror', 'vignette', '#d3202b'),
        ],
        'Sci-Fi' => [
            $a('steins-gate', 'Steins;Gate', 'Sci-Fi, Thriller', 'glitch', '#ffb02e'),
            $a('psycho-pass', 'Psycho-Pass', 'Sci-Fi, Action', 'scan', '#4ad7ff'),
            $a('evangelion', 'Evangelion', 'Sci-Fi, Mecha', 'rings', '#ff7a1a'),
            $a('gintama', 'Gintama', 'Sci-Fi, Comedy', 'flash', '#ffffff'),
        ],
        'Romance' => [
            $a('your-name', 'Your Name', 'Romance, Drama', 'petals', '#ffd9a8'),
            $a('a-silent-voice', 'A Silent Voice', 'Romance, Drama', 'rings', '#8ecbff'),
            $a('toradora', 'Toradora!', 'Romance, Comedy', 'petals', '#ff9a5a'),
            $a('clannad', 'Clannad', 'Romance, Slice of Life', 'petals', '#fff4e0'),
        ],
    ];
}

// Find by slug, or by title (the old site linked by title).
function anime_find(string $key): ?array
{
    foreach (anime_catalog() as $list) {
        foreach ($list as $item) {
            if ($item['slug'] === $key || strcasecmp($item['title'], $key) === 0) {
                return $item;
            }
        }
    }
    return null;
}
