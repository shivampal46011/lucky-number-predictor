import os
import sys
import pandas as pd
import json

def add_rows_to_csv(input_data, input_file=None):
    public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

    # Load the existing data from the CSV file
    existing_data = pd.read_csv(public_csv) if os.path.isfile(public_csv) else pd.DataFrame(columns=['date', 'number', 'win/loss'])

    # Append the input data to the existing data
    if input_data:
        input_data = json.loads(input_data)
        input_df = pd.DataFrame(input_data)
        existing_data = pd.concat([existing_data, input_df], ignore_index=True)

    # Append data from the input file to the existing data
    if input_file:  
        input_df = pd.read_csv(input_file)
        existing_data = pd.concat([existing_data, input_df], ignore_index=True)

    # Save the updated data to the CSV file
    existing_data.to_csv(public_csv, index=False)
    print(f"Rows added to {public_csv} successfully.")

if __name__ == '__main__':
    input_data = None
    input_file = None

    # Check if the input argument is provided
    if len(sys.argv) < 2:
        print("Please provide the input data or input file as a command-line argument.")
        sys.exit(1)

    # Check if the input argument is a list of dictionaries or a file path
    try:
        input_data = eval(sys.argv[1])
    except (ValueError, SyntaxError):
        input_file = sys.argv[1]

    # Call the function to add rows to the CSV file
    add_rows_to_csv(input_data, input_file)