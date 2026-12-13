# Orbit.fm

Website for [orbit.fm](https://www.orbit.fm).

## Running

```
npm install
npm run develop
```

Two optional settings can go in a `.env` file:

```
GOOGLE_ANALYTICS_TRACKING_ID=UA-12345678-1
PODCAST_REDIRECT_URL=https://dts.podtrac.com/redirect.mp3/
```

## Content

All of the site's content lives in JSON files in [`content`](content), one directory per type:

| Directory | What it holds |
| --- | --- |
| `content/podcasts` | The shows. |
| `content/episodes` | Every episode of every show. |
| `content/people` | Hosts and guests. |
| `content/link-types` | The kinds of link a podcast or person can have (Twitter, RSS, ...) and their icons. |
| `content/tags` | Tags an episode can list, such as the book it discusses. |
| `content/images` | The images the JSON files point to. |

A file's name is its id. Files refer to each other by that name without the extension, so an episode with `"podcast": "bookbytes"` and `"hosts": ["adam-garrett-harris"]` belongs to `content/podcasts/bookbytes.json` and is hosted by `content/people/adam-garrett-harris.json`. The file names of podcasts and people are also their URLs (`/bookbytes`, `/people/adam-garrett-harris`).

Images are paths relative to the JSON file, like `"image": "../images/people/adam-garrett-harris.jpg"`.

### Adding an episode

Copy the latest episode of the show in `content/episodes` to a new file named after the show and episode number (`bookbytes-048.json`) and update its fields:

- `episodeNumber` (with `season`, if the show has seasons) decides the episode's URL.
- `publicationDate` is an ISO date (`2023-11-10`).
- `duration` is `hh:mm:ss`, and `audioLength` is the size of the audio file in bytes.
- `showNotes` is Markdown.
- `guid` is how podcast apps tell episodes apart, so it must never change after an episode is published. Delete it from the copy: a new episode without one uses its URL. Leave the existing ones alone.

## Built with Gatsby

[Gatsby documentation](https://www.gatsbyjs.org/docs/)
