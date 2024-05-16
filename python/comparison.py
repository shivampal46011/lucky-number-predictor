import pandas as pd
import os
import json

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def getComparison():
    data = pd.read_csv(public_csv)
    result_df = data.groupby('number')['win/loss'].value_counts().unstack(fill_value=0)
    result_df = result_df.rename(columns={'win': 'wins', 'loss': 'losses'})

    # Calculate the ratio
    result_df['total'] = result_df['wins'] + result_df['losses']
    result_df['ratio'] = (result_df['wins'] / result_df['total'] * 100).round(2).astype(str) + '%'

    # Drop the 'total' column and reset the index
    result_df = result_df.drop('total', axis=1).reset_index()

    # Convert to a list of dictionaries
    result_list = result_df.to_dict('records')

    # Convert to JSON
    json_data = json.dumps(result_list)
    print(json_data)

if __name__ == '__main__':
    getComparison()