import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { NextResponse } from 'next/server';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'eu-north-1',
});
const docClient = DynamoDBDocumentClient.from(client);

// GET single digest
export async function GET(request, { params }) {
  try {
    const { id: digestId } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    console.log('Getting digest:', { userId, digestId });

    const command = new GetCommand({
      TableName: 'fdy_Digests',
      Key: { userId, digestId }
    });

    const response = await docClient.send(command);
    
    if (!response.Item) {
      return NextResponse.json({ error: 'Digest not found' }, { status: 404 });
    }
    
    return NextResponse.json({ digest: response.Item });
  } catch (error) {
    console.error('Error getting digest:', error);
    return NextResponse.json({ error: 'Failed to get digest' }, { status: 500 });
  }
}

// PUT update digest
export async function PUT(request, { params }) {
  try {
    const { id: digestId } = await params;
    const body = await request.json();
    const { userId, name, feeds, frequency, time, weekDay, monthlyType, monthlyDate, monthlyWeek, monthlyWeekDay } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    console.log('Updating digest:', { userId, digestId, body });

    // Build update expression dynamically
    const updates = [];
    const attributeValues = {};
    const attributeNames = {};

    if (name !== undefined) {
      updates.push('#name = :name');
      attributeValues[':name'] = name;
      attributeNames['#name'] = 'name';
    }

    if (feeds !== undefined) {
      updates.push('feeds = :feeds');
      attributeValues[':feeds'] = feeds;
    }

    if (frequency !== undefined) {
      updates.push('frequency = :frequency');
      attributeValues[':frequency'] = frequency;
    }

    if (time !== undefined) {
      updates.push('#time = :time');
      attributeValues[':time'] = time;
      attributeNames['#time'] = 'time';
    }

    if (weekDay !== undefined) {
      updates.push('weekDay = :weekDay');
      attributeValues[':weekDay'] = weekDay;
    }

    if (monthlyType !== undefined) {
      updates.push('monthlyType = :monthlyType');
      attributeValues[':monthlyType'] = monthlyType;
    }

    if (monthlyDate !== undefined) {
      updates.push('monthlyDate = :monthlyDate');
      attributeValues[':monthlyDate'] = monthlyDate;
    }

    if (monthlyWeek !== undefined) {
      updates.push('monthlyWeek = :monthlyWeek');
      attributeValues[':monthlyWeek'] = monthlyWeek;
    }

    if (monthlyWeekDay !== undefined) {
      updates.push('monthlyWeekDay = :monthlyWeekDay');
      attributeValues[':monthlyWeekDay'] = monthlyWeekDay;
    }

    // Add updated timestamp
    updates.push('updatedAt = :updatedAt');
    attributeValues[':updatedAt'] = new Date().toISOString();

    const command = new UpdateCommand({
      TableName: 'fdy_Digests',
      Key: { userId, digestId },
      UpdateExpression: `SET ${updates.join(', ')}`,
      ExpressionAttributeValues: attributeValues,
      ...(Object.keys(attributeNames).length > 0 && { ExpressionAttributeNames: attributeNames }),
      ReturnValues: 'ALL_NEW'
    });

    const response = await docClient.send(command);
    
    return NextResponse.json({ 
      success: true, 
      digest: response.Attributes,
      message: 'Digest updated successfully' 
    });
  } catch (error) {
    console.error('Error updating digest:', error);
    return NextResponse.json({ error: 'Failed to update digest' }, { status: 500 });
  }
}

// DELETE digest
export async function DELETE(request, { params }) {
  try {
    const { id: digestId } = await params;
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    console.log('Deleting digest:', { userId, digestId });

    const command = new DeleteCommand({
      TableName: 'fdy_Digests',
      Key: { userId, digestId }
    });

    await docClient.send(command);
    
    return NextResponse.json({ 
      success: true,
      message: 'Digest deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting digest:', error);
    return NextResponse.json({ error: 'Failed to delete digest' }, { status: 500 });
  }
}

// PATCH for toggling active status
export async function PATCH(request, { params }) {
  try {
    const { id: digestId } = await params;
    const body = await request.json();
    const { active, userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    console.log('Updating digest active status:', { userId, digestId, active });

    const command = new UpdateCommand({
      TableName: 'fdy_Digests',
      Key: { userId, digestId },
      UpdateExpression: 'SET active = :active',
      ExpressionAttributeValues: {
        ':active': active
      }
    });

    await docClient.send(command);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating digest:', error);
    return NextResponse.json({ error: 'Failed to update digest' }, { status: 500 });
  }
}
