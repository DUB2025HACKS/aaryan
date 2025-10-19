import { invoke } from '@forge/api';

export const run = async (event, context) => {
  console.log('Rovo Action - Auto Ticket Creation');
  
  try {
    // Extract the feature request from the Rovo Agent input
    const { featureRequest } = event.inputs;
    
    if (!featureRequest) {
      throw new Error('Feature request input is required');
    }
    
    console.log('Processing feature request:', featureRequest);
    
    // The Rovo Agent will process the feature request and return structured output
    // We need to wait for the Rovo Agent to complete and return the structured data
    // For now, we'll simulate the structured output based on the feature request
    // In a real implementation, this would come from the Rovo Agent's processing
    
    // Parse the feature request and create structured data
    const parsedData = {
      title: `Implement: ${featureRequest.substring(0, 50)}...`,
      description: featureRequest,
      projectKey: 'PROJ', // Default project key
      tasks: [
        {
          title: 'Analysis and Design',
          description: 'Analyze requirements and create technical design',
          storyPoints: 3,
          timeEstimate: '1d'
        },
        {
          title: 'Core Implementation',
          description: 'Implement the main functionality',
          storyPoints: 5,
          timeEstimate: '2d'
        },
        {
          title: 'Testing and Validation',
          description: 'Write tests and validate functionality',
          storyPoints: 2,
          timeEstimate: '1d'
        }
      ]
    };
    
    // Validate required fields
    if (!parsedData.title || !parsedData.description || !parsedData.tasks) {
      throw new Error('Structured output must contain title, description, and tasks array');
    }
    
    // Create the main Story issue
    console.log('Creating main Story issue...');
    const storyPayload = {
      fields: {
        project: {
          key: parsedData.projectKey || 'PROJ' // Default project key, should be configurable
        },
        issuetype: {
          name: 'Story'
        },
        summary: parsedData.title,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: parsedData.description
                }
              ]
            }
          ]
        }
      }
    };
    
    const storyResponse = await invoke('api.asApp().requestJira', {
      path: '/rest/api/3/issue',
      method: 'POST',
      body: storyPayload
    });
    
    if (!storyResponse.ok) {
      const errorData = await storyResponse.json();
      throw new Error(`Failed to create Story: ${JSON.stringify(errorData)}`);
    }
    
    const storyData = await storyResponse.json();
    const storyId = storyData.id;
    const storyKey = storyData.key;
    
    console.log(`Successfully created Story: ${storyKey} (ID: ${storyId})`);
    
    // Create sub-tasks for each task in the tasks array
    const createdSubtasks = [];
    
    for (let i = 0; i < parsedData.tasks.length; i++) {
      const task = parsedData.tasks[i];
      
      console.log(`Creating sub-task ${i + 1}/${parsedData.tasks.length}: ${task.title}`);
      
      const subtaskPayload = {
        fields: {
          project: {
            key: parsedData.projectKey || 'PROJ' // Same project as parent
          },
          issuetype: {
            name: 'Sub-task'
          },
          parent: {
            key: storyKey
          },
          summary: task.title,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: task.description || 'No description provided'
                  }
                ]
              }
            ]
          },
          // Set Story Points field (placeholder field ID - replace with actual field ID)
          'customfield_10002': task.storyPoints || 1, // TODO: Replace with actual Story Points field ID
          // Set Time Estimate field (placeholder field ID - replace with actual field ID)  
          'customfield_10003': task.timeEstimate || '1h' // TODO: Replace with actual Time Estimate field ID
        }
      };
      
      try {
        const subtaskResponse = await invoke('api.asApp().requestJira', {
          path: '/rest/api/3/issue',
          method: 'POST',
          body: subtaskPayload
        });
        
        if (!subtaskResponse.ok) {
          const errorData = await subtaskResponse.json();
          console.error(`Failed to create sub-task ${task.title}:`, errorData);
          continue; // Continue with next task instead of failing completely
        }
        
        const subtaskData = await subtaskResponse.json();
        createdSubtasks.push({
          key: subtaskData.key,
          id: subtaskData.id,
          title: task.title,
          storyPoints: task.storyPoints,
          timeEstimate: task.timeEstimate
        });
        
        console.log(`Successfully created sub-task: ${subtaskData.key}`);
        
      } catch (subtaskError) {
        console.error(`Error creating sub-task ${task.title}:`, subtaskError);
        // Continue with next task
      }
    }
    
    // Return the structured data in the format expected by the frontend
    return {
      summary: parsedData.title,
      description: parsedData.description,
      tasks: parsedData.tasks.map(task => ({
        title: task.title,
        type: 'Sub-task',
        storyPoints: task.storyPoints,
        timeEstimate: task.timeEstimate
      }))
    };
    
  } catch (error) {
    console.error('Error in Rovo action:', error);
    // Return error in the format expected by the frontend
    throw new Error(`Failed to process feature request: ${error.message}`);
  }
};
