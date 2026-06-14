import { useState, useEffect } from 'react';
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { getStoryTimeRemaining } from '../../utils/helpers';
import api from '../../utils/api';

const StoryViewer = ({ storyGroup, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const story = storyGroup.stories[currentIndex];

  useEffect(() => {
    api.post(`/stories/${story._id}/view`).catch(() => {});
  }, [story._id]);

  useEffect(() => {
    const duration = 5000;
    const interval = 50;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += interval;
      setProgress((elapsed / duration) * 100);

      if (elapsed >= duration) {
        if (currentIndex < storyGroup.stories.length - 1) {
          setCurrentIndex((i) => i + 1);
          setProgress(0);
        } else {
          onClose();
        }
      }
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, storyGroup.stories.length, onClose]);

  const goNext = () => {
    if (currentIndex < storyGroup.stories.length - 1) {
      setCurrentIndex((i) => i + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setProgress(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center animate-fade-in">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
      >
        <X className="w-6 h-6 text-white" />
      </button>

      <div className="relative w-full max-w-md h-[80vh] mx-4">
        <div className="absolute top-0 left-0 right-0 z-10 flex gap-1 p-3">
          {storyGroup.stories.map((_, i) => (
            <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-100"
                style={{
                  width: i < currentIndex ? '100%' : i === currentIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        <div className="absolute top-8 left-0 right-0 z-10 flex items-center gap-3 px-4">
          <img
            src={storyGroup.user.avatar}
            alt={storyGroup.user.username}
            className="w-8 h-8 rounded-full"
          />
          <div>
            <p className="text-white text-sm font-medium">{storyGroup.user.username}</p>
            <p className="text-white/60 text-xs">{getStoryTimeRemaining(story.expiresAt)} left</p>
          </div>
        </div>

        <div className="w-full h-full flex items-center justify-center rounded-2xl overflow-hidden">
          {story.mediaType === 'video' ? (
            <video src={story.mediaUrl} className="max-w-full max-h-full object-contain" autoPlay muted />
          ) : (
            <img src={story.mediaUrl} alt="Story" className="max-w-full max-h-full object-contain" />
          )}
        </div>

        {story.caption && (
          <div className="absolute bottom-8 left-0 right-0 text-center px-4">
            <p className="text-white text-sm">{story.caption}</p>
          </div>
        )}

        <button onClick={goPrev} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 text-white/50 hover:text-white">
          <ChevronLeft className="w-8 h-8" />
        </button>
        <button onClick={goNext} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/50 hover:text-white">
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

const StoriesTray = () => {
  const { stories, addStory } = useChat();
  const [viewingStory, setViewingStory] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStory, setNewStory] = useState({ mediaUrl: '', caption: '' });

  const handleAddStory = async (e) => {
    e.preventDefault();
    if (!newStory.mediaUrl.trim()) return;
    await addStory(newStory.mediaUrl, 'image', newStory.caption);
    setNewStory({ mediaUrl: '', caption: '' });
    setShowAddForm(false);
  };

  return (
    <>
      <div className="px-4 py-3 border-b border-gray-200/50 dark:border-white/5">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Status
          </h4>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <Plus className="w-4 h-4 text-crimson-light dark:text-crimson" />
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddStory} className="mb-3 space-y-2 animate-slide-up">
            <input
              type="url"
              placeholder="Image URL for your story"
              className="input-field text-xs"
              value={newStory.mediaUrl}
              onChange={(e) => setNewStory({ ...newStory, mediaUrl: e.target.value })}
            />
            <input
              type="text"
              placeholder="Caption (optional)"
              className="input-field text-xs"
              value={newStory.caption}
              onChange={(e) => setNewStory({ ...newStory, caption: e.target.value })}
            />
            <button type="submit" className="btn-primary text-xs w-full py-2">
              Post Story
            </button>
          </form>
        )}

        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
          {stories.map((group) => (
            <button
              key={group.user._id}
              onClick={() => setViewingStory(group)}
              className="flex flex-col items-center gap-1 flex-shrink-0 group"
            >
              <div className="story-ring group-hover:scale-105 transition-transform duration-200">
                <img
                  src={group.user.avatar}
                  alt={group.user.username}
                  className="w-12 h-12 rounded-full object-cover"
                />
              </div>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 truncate max-w-[48px]">
                {group.user.username}
              </span>
            </button>
          ))}

          {stories.length === 0 && !showAddForm && (
            <p className="text-xs text-gray-400 dark:text-gray-500 py-2">No stories yet</p>
          )}
        </div>
      </div>

      {viewingStory && (
        <StoryViewer storyGroup={viewingStory} onClose={() => setViewingStory(null)} />
      )}
    </>
  );
};

export default StoriesTray;
