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

    # Ensure columns are strings and remove any extra spaces
    df['threeBall'] = df['threeBall'].astype(str).str.strip()
    df['fourBall']  = df['fourBall'].astype(str).str.strip()
    df['game'] = df['game'].astype(str).str.strip()

    total_draws = len(df)
    matching_rows = pd.DataFrame()

    # If number filter is provided
    if number:
        # Check both threeBall and fourBall columns for matches
        threeball_matches = df[df['threeBall'] == number]
        fourball_matches  = df[df['fourBall'] == number]
        
        matching_rows = pd.concat([threeball_matches, fourball_matches], ignore_index=True)

        # No filtering by game: just use the matching rows
        frequency = len(matching_rows)

        recent_wins = [
            {'game': row['game'], 'date': row['date']}
            for _, row in matching_rows.sort_values('date', ascending=False).head(5).iterrows()
        ]

        result = {
            'frequency': frequency,
            'totalDraws': total_draws,
            'recentWins': recent_wins
        }

        return json.dumps(result)

    # If only game filter provided
    elif game:
        game_filtered = df[df['game'].str.lower() == game.lower()]
        return game_filtered.to_json(orient='records')

    # No filters: return all rows
    else:
        return df.to_json(orient='records')


if __name__ == '__main__':
    game   = sys.argv[1] if len(sys.argv) > 1 else None
    number = sys.argv[2] if len(sys.argv) > 2 else None
    print(extract(game, number))
