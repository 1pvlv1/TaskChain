// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TaskChain {
    struct Task {
        uint256 id;
        string title;
        string description;
        address author;
        address executor;
        bool isCompleted;
        bool isDeleted;
    }

    uint256 public nextTaskId = 1;

    mapping(uint256 => Task) private tasks;

    event TaskCreated(
        uint256 indexed id,
        address indexed author,
        address indexed executor,
        string title
    );

    event TaskStatusChanged(uint256 indexed id, bool isCompleted);

    event TaskDeleted(uint256 indexed id);

    modifier taskExists(uint256 _id) {
        require(_id > 0 && _id < nextTaskId, "Task does not exist");
        _;
    }

    modifier taskNotDeleted(uint256 _id) {
        require(!tasks[_id].isDeleted, "Task is deleted");
        _;
    }

    function createTask(
        string memory _title,
        string memory _description,
        address _executor
    ) external {
        require(bytes(_title).length > 0, "Title is required");
        require(_executor != address(0), "Invalid executor");

        uint256 taskId = nextTaskId;

        tasks[taskId] = Task({
            id: taskId,
            title: _title,
            description: _description,
            author: msg.sender,
            executor: _executor,
            isCompleted: false,
            isDeleted: false
        });

        nextTaskId++;

        emit TaskCreated(taskId, msg.sender, _executor, _title);
    }

    function toggleTaskStatus(uint256 _id)
        external
        taskExists(_id)
        taskNotDeleted(_id)
    {
        Task storage task = tasks[_id];

        require(msg.sender == task.executor, "Only executor");

        task.isCompleted = !task.isCompleted;

        emit TaskStatusChanged(_id, task.isCompleted);
    }

    function deleteTask(uint256 _id)
        external
        taskExists(_id)
        taskNotDeleted(_id)
    {
        Task storage task = tasks[_id];

        require(msg.sender == task.author, "Only author");

        task.isDeleted = true;

        emit TaskDeleted(_id);
    }

    function getTasks() external view returns (Task[] memory) {
        Task[] memory result = new Task[](nextTaskId - 1);

        for (uint256 i = 1; i < nextTaskId; i++) {
            result[i - 1] = tasks[i];
        }

        return result;
    }
}