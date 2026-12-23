interface ActivityItemProps {
    user: string;
    action: string;
    target: string;
    time: string;
    avatar?: string;
  }
  
  function ActivityItem({
    user,
    action,
    target,
    time,
    avatar = "AR",
  }: ActivityItemProps) {
    return (
      <div className="flex items-start gap-3 py-4">
  
        {/* Avatar */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-medium text-white">
          {avatar}
        </div>
  
        {/* Activity Content */}
        <div className="min-w-0 flex-1">
  
          <p className="text-sm leading-5 text-gray-300">
            <span className="font-medium text-white">
              {user}
            </span>{" "}
            <span className="text-gray-500">
              {action}
            </span>{" "}
            <span className="font-medium text-gray-300">
              {target}
            </span>
          </p>
  
          <p className="mt-1 text-xs text-gray-600">
            {time}
          </p>
  
        </div>
      </div>
    );
  }
  
  export default ActivityItem;