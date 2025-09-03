'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
  Button, 
  List, 
  Space, 
  Typography, 
  message,
  Popconfirm,
  Card,
  Avatar,
  Divider
} from 'antd';
import { 
  SendOutlined,
  DeleteOutlined,
  UserOutlined,
  MessageOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { ProjectComment, ProjectTask } from '@/types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Title, Text } = Typography;

interface CommentsManagerProps {
  projectId: string;
  taskId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CommentsManager({ projectId, taskId, isOpen, onClose }: CommentsManagerProps) {
  const [comments, setComments] = useState<ProjectComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [replyForm] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [isOpen, projectId, taskId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const url = taskId 
        ? `/api/projects/${projectId}/tasks/${taskId}/comments`
        : `/api/projects/${projectId}/comments`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      const data = await response.json();
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments:', error);
      message.error('Failed to fetch comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (values: { content: string }) => {
    try {
      setSubmitting(true);

      const response = await fetch(
        taskId 
          ? `/api/projects/${projectId}/tasks/${taskId}/comments`
          : `/api/projects/${projectId}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(values),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to submit comment');
      }

      const newComment = await response.json();
      setComments(prev => [newComment, ...prev]);
      form.resetFields();
      message.success('Comment added successfully');
    } catch (error) {
      console.error('Error submitting comment:', error);
      message.error('Failed to submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (values: { content: string }, parentId: string) => {
    try {
      setSubmitting(true);

      const response = await fetch(
        taskId 
          ? `/api/projects/${projectId}/tasks/${taskId}/comments`
          : `/api/projects/${projectId}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...values,
            parent_comment_id: parentId
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to submit reply');
      }

      const newReply = await response.json();
      setComments(prev => [newReply, ...prev]);
      replyForm.resetFields();
      setReplyingTo(null);
      message.success('Reply added successfully');
    } catch (error) {
      console.error('Error submitting reply:', error);
      message.error('Failed to submit reply');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/comments/${commentId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete comment');
      }

      message.success('Comment deleted successfully');
      fetchComments();
    } catch (error) {
      console.error('Error deleting comment:', error);
      message.error('Failed to delete comment');
    }
  };

  const renderComment = (comment: ProjectComment, isReply = false) => (
    <List.Item
      key={comment.id}
      style={{ 
        paddingLeft: isReply ? 40 : 0,
        borderLeft: isReply ? '2px solid #f0f0f0' : 'none',
        marginLeft: isReply ? 20 : 0
      }}
    >
      <List.Item.Meta
        avatar={
          <Avatar 
            icon={<UserOutlined />} 
            src={comment.author?.avatar_url}
          />
        }
        title={
          <Space>
            <Text strong>{comment.author?.full_name || comment.author?.email || 'Unknown User'}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {dayjs(comment.created_at).format('MMM DD, YYYY HH:mm')}
            </Text>
            {comment.updated_at !== comment.created_at && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                (edited)
              </Text>
            )}
          </Space>
        }
        description={
          <div>
            <div style={{ marginBottom: 8 }}>
              {comment.content}
            </div>
            <Space>
              <Button
                type="text"
                size="small"
                icon={<ReloadOutlined />}
                onClick={() => setReplyingTo(comment.id)}
              >
                Reply
              </Button>
              <Popconfirm
                title="Delete Comment"
                description="Are you sure you want to delete this comment?"
                onConfirm={() => handleDeleteComment(comment.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                >
                  Delete
                </Button>
              </Popconfirm>
            </Space>
            
            {/* Reply Form */}
            {replyingTo === comment.id && (
              <Card size="small" style={{ marginTop: 8 }}>
                <Form
                  form={replyForm}
                  onFinish={(values) => handleReply(values, comment.id)}
                  layout="vertical"
                >
                  <Form.Item
                    name="content"
                    rules={[
                      { required: true, message: 'Please enter your reply' },
                      { max: 1000, message: 'Reply must be less than 1000 characters' }
                    ]}
                  >
                    <TextArea 
                      rows={3} 
                      placeholder="Write your reply..."
                      autoFocus
                    />
                  </Form.Item>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Space>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={submitting}
                        icon={<SendOutlined />}
                      >
                        Reply
                      </Button>
                      <Button onClick={() => {
                        setReplyingTo(null);
                        replyForm.resetFields();
                      }}>
                        Cancel
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
            )}
          </div>
        }
      />
    </List.Item>
  );

  // Group comments by parent
  const topLevelComments = comments.filter(comment => !comment.parent_comment_id);
  const replies = comments.filter(comment => comment.parent_comment_id);

  return (
    <Modal
      title={taskId ? "Task Comments" : "Project Comments"}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={800}
    >
      {/* Add Comment Form */}
      <Card title="Add Comment" style={{ marginBottom: 24 }}>
        <Form
          form={form}
          onFinish={handleSubmitComment}
          layout="vertical"
        >
          <Form.Item
            name="content"
            rules={[
              { required: true, message: 'Please enter your comment' },
              { max: 1000, message: 'Comment must be less than 1000 characters' }
            ]}
          >
            <TextArea 
              rows={4} 
              placeholder="Write your comment..."
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              icon={<SendOutlined />}
            >
              Post Comment
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* Comments List */}
      <Card title={`Comments (${comments.length})`}>
        {topLevelComments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <MessageOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">No comments yet</Text>
            </div>
            <div>
              <Text type="secondary">Be the first to comment!</Text>
            </div>
          </div>
        ) : (
          <List
            loading={loading}
            dataSource={topLevelComments}
            renderItem={(comment) => (
              <div key={comment.id}>
                {renderComment(comment)}
                {/* Render replies */}
                {replies
                  .filter(reply => reply.parent_comment_id === comment.id)
                  .map(reply => renderComment(reply, true))
                }
                <Divider />
              </div>
            )}
          />
        )}
      </Card>
    </Modal>
  );
}
