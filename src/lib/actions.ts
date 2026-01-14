'use server';

import type { Property } from './types';
import { propertiesData } from './data';

// To connect to BigQuery, you'll first need to install the client library.
// Run this command in your terminal:
// npm install @google-cloud/bigquery

// Then, you can uncomment the code below and replace the placeholder values.
// const { BigQuery } = require('@google-cloud/bigquery');

export async function getProperties(): Promise<Property[]> {
  // In a real-world application, you would fetch this data from a database
  // like BigQuery, PostgreSQL, or Firestore.
  
  // --- BigQuery Integration Example ---
  // Uncomment the following block and replace with your project details.
  /*
  try {
    const bigquery = new BigQuery({
      // Your Google Cloud project ID
      // projectId: 'your-gcp-project-id', 
    });

    // The SQL query to run
    const query = `SELECT * FROM \`your-gcp-project-id.your_bigquery_dataset.your_properties_table\``;

    const options = {
      query: query,
      // Location must match that of the dataset(s) referenced in the query.
      location: 'US', // e.g., 'US', 'EU', 'asia-northeast1'
    };

    // Run the query
    const [rows] = await bigquery.query(options);

    console.log('Successfully fetched properties from BigQuery.');
    
    // It's a good practice to map the rows to your Property type here
    // to ensure data consistency.
    return rows as Property[];

  } catch (error) {
    console.error("ERROR: Could not fetch data from BigQuery", error);
    // Returning mock data as a fallback in case of an error.
    // In production, you might want to throw the error or handle it differently.
    return propertiesData;
  }
  */

  // Returning sample data for now.
  // You can remove this promise once you've connected to BigQuery.
  console.log("Returning mock property data. Update src/lib/actions.ts to connect to BigQuery.");
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(propertiesData);
    }, 500); // Simulate network delay
  });
}
