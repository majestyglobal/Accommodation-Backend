// src/utils/helpers.ts
import GroupsModel from '../models/Group';

export async function generateGroupNumber(nationality: 'Indian' | 'Foreign'): Promise<string> {
  const prefix = nationality === 'Indian' ? '1' : '2';
  
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2); // 25
  const month = (now.getMonth() + 1).toString().padStart(2, '0'); // 10
  const day = now.getDate().toString().padStart(2, '0'); // 23
  
  const datePrefix = `${prefix}${year}${month}${day}`; // 1251023
  
  // Find the last group created today with this prefix
  const lastGroup = await GroupsModel.findOne({ 
      groupNumber: { $regex: new RegExp(`^${datePrefix}`) } 
    })
    .sort({ groupNumber: -1 })
    .lean();
    
  let sequence = 1;
  if (lastGroup) {
    const lastSeq = parseInt(lastGroup.groupNumber.slice(-4), 10);
    sequence = lastSeq + 1;
  }
  
  const sequenceStr = sequence.toString().padStart(4, '0'); // 0001
  
  return `${datePrefix}${sequenceStr}`;
}