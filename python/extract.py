# python/extract.py
import json
import pandas as pd
import os
import sys

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def extract(game=None, number=None):
    df = pd.read_csv(public_csv)

    # Normalize inputs
    game = game.strip() if game else None
    number = str(number).strip() if number else None

    if number:
        matching_rows = pd.DataFrame()

        # Try searching in threeBall
        df['threeBall'] = df['threeBall'].astype(str)
        matching_rows = df[df['threeBall'] == number]

        # If not found in threeBall, try fourBall
        if matching_rows.empty:
            df['fourBall'] = df['fourBall'].astype(str)
            matching_rows = df[df['fourBall'] == number]

        # If game is specified, further filter by it
        if game and not matching_rows.empty:
            matching_rows = matching_rows[matching_rows['game'] == game]

        if matching_rows.empty:
            result = {
                'frequency': 0,
                'recentWins': []
            }
        else:
            recent_wins = [
                {'game': row['game'], 'date': row['date']}
                for _, row in matching_rows.head(5).iterrows()
            ]
            result = {
                'frequency': len(matching_rows),
                'recentWins': recent_wins
            }

        return json.dumps(result)

    elif game:
        # Filter by game only
        game_filtered = df[df['game'] == game]
        return game_filtered.to_json(orient='records')

    else:
        # No filters, return everything
        return df.to_json(orient='records')


if __name__ == '__main__':
    game = sys.argv[1] if len(sys.argv) > 1 else None
    number = sys.argv[2] if len(sys.argv) > 2 else None
    extractValue = extract(game, number)
    print(extractValue)
