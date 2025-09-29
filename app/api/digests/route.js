// app/api/digests/route.js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'eu-north-1',
});
const docClient = DynamoDBDocumentClient.from(client);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    console.log('API called with userId:', userId);

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const command = new QueryCommand({
      TableName: 'fdy_Digests',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    });

    console.log('DynamoDB query:', command);

    const response = await docClient.send(command);
    
    console.log('DynamoDB response:', response);
    
    return NextResponse.json({ digests: response.Items || [] });
  } catch (error) {
    console.error('Error fetching digests:', error);
    return NextResponse.json({ error: 'Failed to fetch digests' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, feeds, frequency, time, active, subscribers } = body;

    console.log('Creating digest with ', body);

    if (!userId || !name || !feeds || feeds.length === 0) {
      return NextResponse.json({ 
        error: 'Missing required fields: userId, name, feeds' 
      }, { status: 400 });
    }

    const digestId = uuidv4();
    const item = {
      userId,
      digestId,
      name,
      feeds,
      frequency: frequency || 'Daily',
      time: time || '09:00',
      active: active !== undefined ? active : true,
      subscribers: subscribers || 0,
      createdAt: new Date().toISOString()
    };

    console.log('Creating digest:', item);

    const command = new PutCommand({
      TableName: 'fdy_Digests',
      Item: item
    });

    await docClient.send(command);
    
    return NextResponse.json({ 
      success: true, 
      digestId,
      message: 'Digest created successfully' 
    });
  } catch (error) {
    console.error('Error creating digest:', error);
    return NextResponse.json({ 
      error: 'Failed to create digest' 
    }, { status: 500 });
  }
}
