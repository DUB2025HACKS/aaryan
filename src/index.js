import { render, Text, TextArea, Button, Fragment, useState, useEffect } from '@forge/ui';
import { invoke } from '@forge/api';

// Loading spinner component
const LoadingSpinner = () => (
  <Fragment>
    <Text>🔄 Processing your request with Rovo Agent...</Text>
    <Text>This may take a few moments...</Text>
  </Fragment>
);

// Main form component
const TicketForm = () => {
  const [featureRequest, setFeatureRequest] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    // Validate form data
    if (!featureRequest.trim()) {
      setError('Please enter a feature request before generating tickets.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Call the Rovo Agent function
      const response = await callRovoAgent(featureRequest);
      setResult(response);
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFeatureRequest('');
    setResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <Fragment>
      <Text size="large" weight="bold">🎫 Dream Ticket Agent</Text>
      <Text>
        Enter your feature request below and let our AI agent automatically break it down into Jira stories and sub-tasks with effort estimates.
      </Text>
      
      <TextArea
        label="Feature Request"
        placeholder="Describe the feature you want to implement..."
        value={featureRequest}
        onChange={setFeatureRequest}
        isRequired={true}
        appearance="default"
        isMonospaced={false}
        resize="vertical"
        minimumRows={6}
      />
      
      <Button 
        text="Generate Tickets" 
        onClick={handleSubmit}
        appearance="primary"
        isDisabled={isLoading}
      />
      
      {isLoading && <LoadingSpinner />}
      
      {error && (
        <Fragment>
          <Text appearance="danger">❌ {error}</Text>
          <Button text="Try Again" onClick={handleReset} appearance="subtle" />
        </Fragment>
      )}
      
      {result && (
        <Fragment>
          <Text appearance="success">✅ Tickets Generated Successfully!</Text>
          <Text weight="bold">Generated Story:</Text>
          <Text>{result.summary}</Text>
          <Text weight="bold">Description:</Text>
          <Text>{result.description}</Text>
          <Text weight="bold">Sub-tasks ({result.tasks.length}):</Text>
          {result.tasks.map((task, index) => (
            <Fragment key={index}>
              <Text>• {task.title}</Text>
              <Text appearance="subtle">  Type: {task.type} | Points: {task.storyPoints} | Time: {task.timeEstimate}</Text>
            </Fragment>
          ))}
          <Button text="Generate New Tickets" onClick={handleReset} appearance="primary" />
        </Fragment>
      )}
    </Fragment>
  );
};

// Function to call the Rovo Agent
const callRovoAgent = async (featureRequestText) => {
  try {
    console.log('Calling Rovo Agent with feature request:', featureRequestText);
    
    // Invoke the Rovo Agent defined in manifest.yml
    const response = await invoke('dream-ticket-agent', 'auto-ticket-creation', {
      featureRequest: featureRequestText
    });
    
    console.log('Rovo Agent response:', response);
    
    // The Rovo Agent returns structured output that we need to parse
    let parsedResponse;
    if (typeof response === 'string') {
      try {
        parsedResponse = JSON.parse(response);
      } catch (parseError) {
        // If it's not JSON, treat it as plain text and try to extract JSON
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Invalid response format from Rovo Agent');
        }
      }
    } else {
      parsedResponse = response;
    }
    
    // Validate the response structure
    if (!parsedResponse.summary || !parsedResponse.description || !parsedResponse.tasks) {
      throw new Error('Invalid response structure from Rovo Agent');
    }
    
    return parsedResponse;
  } catch (error) {
    console.error('Error calling Rovo Agent:', error);
    throw new Error(`Failed to generate tickets: ${error.message}`);
  }
};

// Main entry point
export const run = async (event, context) => {
  console.log('Dream Ticket Agent - Frontend module loaded');
  
  return render(<TicketForm />);
};
