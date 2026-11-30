# Experiments

The steps that led to the real app, kept for history. They are not maintained, and Spotify Pins doesn't need them.

Run any of them **from the project root** (the folder with `server.py`), for example `python experiments/list_playlists.py`, so they can find your `.env` and your saved login.

| File | What it was |
|---|---|
| `test_login.py` | Step 1: log in to Spotify and print your name |
| `list_playlists.py` | Step 2: fetch every playlist (using pagination) and split them into owned and followed |
| `test_items.py` | Step 3: test which playlists let us read their songs |
| `collect_all.py` | Step 4: collect every song from every owned playlist and print a summary |
| `show_all.py` | Reads the database and prints the "All songs" view in the terminal |
| `streamlit_prototype.py` | The first interface, built with Streamlit |

These early scripts were written before `spotify_auth.py` existed, so each one carries its own copy of the permissions list.

## Running the Streamlit prototype

It needs two extra packages (they are not in `requirements.txt`) and a database made by `python sync.py`:

```
python -m pip install streamlit pandas
python -m streamlit run experiments/streamlit_prototype.py
```

Run it from the project root so it finds `spotify_pins.db` and the theme in `.streamlit/config.toml`.