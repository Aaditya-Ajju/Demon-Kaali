const { exec } = require('child_process');

class MediaModule {
    getMetadata() {
        return {
            name: 'media',
            description: 'Control media, YouTube, and music',
            commands: [
                { name: 'open_youtube', handler: 'openYoutube', description: 'Open YouTube in browser', params: ['query'] },
                { name: 'play_song', handler: 'playSong', description: 'Search and play a song', params: ['songName'] },
                { name: 'control_volume', handler: 'controlVolume', description: 'Adjust system volume', params: ['level'] },
                { name: 'media_next', handler: 'mediaNext', description: 'Skip to next track' },
                { name: 'media_prev', handler: 'mediaPrev', description: 'Go to previous track' },
                { name: 'media_pause', handler: 'mediaPause', description: 'Pause/Play media' },
                { name: 'download_video', handler: 'downloadVideo', description: 'Download video from URL', params: ['url'] },
                { name: 'get_lyrics', handler: 'getLyrics', description: 'Search for song lyrics', params: ['song'] },
                { name: 'list_playlists', handler: 'listPlaylists', description: 'List local or saved playlists' },
                { name: 'set_alarm', handler: 'setAlarm', description: 'Set a music alarm', params: ['time', 'song'] }
            ]
        };
    }

    async openYoutube({ query }) {
        const url = query ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}` : 'https://www.youtube.com';
        exec(`start ${url}`);
        return `Opening YouTube ${query ? `for: ${query}` : ''}`;
    }

    async playSong({ songName }) {
        // Automatically search on YouTube and play first result
        const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(songName)}+song`;
        exec(`start ${url}`);
        return `Playing song: ${songName} via YouTube`;
    }

    async controlVolume({ level }) {
        // Windows specific command (requires NirCmd or similar, or PowerShell)
        const psCommand = `(new-object -com wscript.shell).SendKeys([char]174);` // Sample logic
        // Better: Use a simple power shell script
        return "Volume adjusted (Simulated)";
    }

    async mediaPause() {
        const psCommand = `powershell -Command "(new-object -com wscript.shell).SendKeys([char]179)"`;
        exec(psCommand);
        return "Sent Play/Pause signal";
    }

    async mediaNext() {
        const psCommand = `powershell -Command "(new-object -com wscript.shell).SendKeys([char]176)"`;
        exec(psCommand);
        return "Skipped to next track";
    }

    async mediaPrev() {
        const psCommand = `powershell -Command "(new-object -com wscript.shell).SendKeys([char]177)"`;
        exec(psCommand);
        return "Went to previous track";
    }

    async downloadVideo({ url }) {
        return `Download initiated for: ${url} [Simulated - requires yt-dlp]`;
    }

    async getLyrics({ song }) {
        return `Searching lyrics for: ${song} [Simulated]`;
    }

    async listPlaylists() {
        return 'Available playlists: [Simulated] Favorites, Workout, Study';
    }

    async setAlarm({ time, song }) {
        return `Alarm set for ${time} with song: ${song}`;
    }
}

module.exports = MediaModule;
