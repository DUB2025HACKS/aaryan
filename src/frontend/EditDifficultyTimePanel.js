import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Form, 
  FormSection, 
  FormHeader, 
  FormFooter, 
  Select, 
  Textfield, 
  Heading,
  Text,
  Spinner,
  SectionMessage
} from '@forge/ui';
import { requestJira } from '@forge/bridge';

/**
 * Edit Difficulty & Time Panel Component
 * 
 * This component provides a UI for editing the difficulty level and time estimate
 * labels on Jira issues. It loads the current issue data, allows users to modify
 * the difficulty and time labels, and saves the changes back to Jira.
 * 
 * Features:
 * - Loads current difficulty and time labels from the issue
 * - Provides dropdown for difficulty selection (Easy, Medium, Hard)
 * - Provides text field for time estimate input
 * - Updates issue labels when saved
 * - Shows loading states and success/error messages
 */
const EditDifficultyTimePanel = () => {
  const [difficulty, setDifficulty] = useState('');
  const [timeEstimate, setTimeEstimate] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info'); // 'success', 'error', 'info'

  // Load current issue data when component mounts
  useEffect(() => {
    loadIssueData();
  }, []);

  /**
   * Loads the current issue data and extracts existing difficulty and time labels
   */
  const loadIssueData = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      // Get the current issue data
      const response = await requestJira('/rest/api/3/issue', {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to load issue: ${response.status}`);
      }
      
      const issue = await response.json();
      const labels = issue.fields.labels || [];
      
      // Extract current difficulty and time from labels
      const difficultyLabel = labels.find(label => label.startsWith('Difficulty:'));
      const timeLabel = labels.find(label => label.startsWith('Time:'));
      
      if (difficultyLabel) {
        setDifficulty(difficultyLabel.replace('Difficulty:', ''));
      }
      if (timeLabel) {
        setTimeEstimate(timeLabel.replace('Time:', ''));
      }
      
      setMessage('Issue data loaded successfully');
      setMessageType('success');
      
    } catch (error) {
      console.error('Error loading issue data:', error);
      setMessage(`Error loading issue: ${error.message}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Saves the updated difficulty and time labels to the issue
   */
  const handleSave = async () => {
    // Validate inputs
    if (!difficulty || !timeEstimate) {
      setMessage('Please fill in both difficulty and time estimate');
      setMessageType('error');
      return;
    }
    
    setSaving(true);
    setMessage('');
    
    try {
      // Get current issue data to preserve other labels
      const response = await requestJira('/rest/api/3/issue', {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to get issue: ${response.status}`);
      }
      
      const issue = await response.json();
      const currentLabels = issue.fields.labels || [];
      
      // Remove old difficulty and time labels to avoid duplicates
      const filteredLabels = currentLabels.filter(label => 
        !label.startsWith('Difficulty:') && !label.startsWith('Time:')
      );
      
      // Add new labels (remove spaces from time estimate for label format)
      const newLabels = [
        ...filteredLabels,
        `Difficulty:${difficulty}`,
        `Time:${timeEstimate.replace(/\s+/g, '')}`
      ];
      
      // Update the issue with new labels
      const updateResponse = await requestJira('/rest/api/3/issue', {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fields: {
            labels: newLabels
          }
        })
      });
      
      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        throw new Error(`Failed to update issue: ${errorData.errorMessages?.join(', ') || updateResponse.status}`);
      }
      
      setMessage('Difficulty and time updated successfully!');
      setMessageType('success');
      
    } catch (error) {
      console.error('Error updating issue:', error);
      setMessage(`Error updating issue: ${error.message}`);
      setMessageType('error');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Handles the reset button to reload original data
   */
  const handleReset = () => {
    loadIssueData();
  };

  // Show loading spinner while loading issue data
  if (loading) {
    return (
      <Box>
        <Spinner />
        <Text>Loading issue data...</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Heading size="medium">Edit Difficulty & Time</Heading>
      
      <Text>
        Update the difficulty level and time estimate for this issue. 
        These values will be added as labels to help with project planning and estimation.
      </Text>
      
      <Form>
        <FormSection>
          <FormHeader title="Issue Assessment" />
          
          <Select
            label="Difficulty Level"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            isRequired
            description="Select the complexity level of this task"
          >
            <option value="">Select difficulty...</option>
            <option value="Easy">Easy - Simple, straightforward task</option>
            <option value="Medium">Medium - Moderate complexity, some challenges</option>
            <option value="Hard">Hard - Complex task requiring significant effort</option>
          </Select>
          
          <Textfield
            label="Time Estimate"
            value={timeEstimate}
            onChange={(e) => setTimeEstimate(e.target.value)}
            placeholder="e.g., 2 hours, 1 day, 1-2 weeks, 3 days"
            isRequired
            description="Estimated time to complete this task"
          />
        </FormSection>
        
        <FormFooter>
          <Button 
            appearance="primary" 
            onClick={handleSave}
            isLoading={saving}
            isDisabled={!difficulty || !timeEstimate}
          >
            {saving ? 'Updating...' : 'Update Issue'}
          </Button>
          
          <Button 
            appearance="default" 
            onClick={handleReset}
            isDisabled={saving}
          >
            Reset
          </Button>
        </FormFooter>
      </Form>
      
      {/* Display success/error messages */}
      {message && (
        <Box marginTop="medium">
          <SectionMessage 
            appearance={messageType === 'error' ? 'error' : messageType === 'success' ? 'success' : 'info'}
            title={messageType === 'error' ? 'Error' : messageType === 'success' ? 'Success' : 'Info'}
          >
            <Text>{message}</Text>
          </SectionMessage>
        </Box>
      )}
    </Box>
  );
};

export default EditDifficultyTimePanel;
