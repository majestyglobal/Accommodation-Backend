import CountersModel from '../models/Counters';
import path from 'path';
import crypto from 'crypto';

export function generateUUID() {
  return crypto.randomUUID();
}

export function generateUniqueFilename(originalName: string): string {
  const fileExt = path.extname(originalName);
  const baseName =crypto.randomBytes(16).toString('hex');
  return `${baseName}${fileExt}`;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}${month}${day}`;
}

export async function generateGroupNumber(
  nationality: 'Indian' | 'Foreign'
): Promise<string> {

  const counterName = nationality === 'Indian' 
    ? "groupNumber_Indian" 
    : "groupNumber_Foreign";
    
  const todayString = getTodayDateString(); // e.g., "20251023"

  // 2. Atomically find and update the counter
  const counter = await CountersModel.findOneAndUpdate(
    { name: counterName },
    
    [
      {
        $set: {
          value: {
            $cond: {
              if: { $eq: ["$date", todayString] }, // IF date is today...
              then: { $add: ["$value", 1] },     // THEN: value + 1
              else: 1                             // ELSE: reset value to 1
            }
          },
          date: todayString // Always set the date to today
        }
      }
    ],
    
    // Options:
    { 
      new: true,           // Return the *newly updated* document
      upsert: true,        // Create the document if it doesn't exist
      setDefaultsOnInsert: true
    }
  );

  // 3. Format the final number
  const prefix = nationality === 'Indian' ? '1' : '2';
  const datePart = todayString.slice(2); // Get "251023" from "20251023"
  const sequenceStr = counter.value.toString().padStart(4, '0'); // "0001"
  
  return `${prefix}${datePart}${sequenceStr}`; // "12510230001"
}