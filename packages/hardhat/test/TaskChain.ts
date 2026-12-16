import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_TaskChain } from "../generated/abis/TaskChain.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_TaskChain>("TaskChain");
  const taskChain = await ethers.getContractAt(abi, address);

  return { taskChain };
}

describe("TaskChain", function () {
  it("Should create a task and save its data", async function () {
    const { taskChain } = await networkHelpers.loadFixture(deployFixture);
    const [author, executor] = await ethers.getSigners();

    await taskChain.createTask("Prepare report", "Complete the blockchain project report", executor.address);

    const tasks = await taskChain.getTasks();

    expect(tasks.length).to.equal(1);
    expect(tasks[0].title).to.equal("Prepare report");
    expect(tasks[0].description).to.equal("Complete the blockchain project report");
    expect(tasks[0].author).to.equal(author.address);
    expect(tasks[0].executor).to.equal(executor.address);
    expect(tasks[0].isCompleted).to.equal(false);
  });

  it("Should emit TaskCreated event", async function () {
    const { taskChain } = await networkHelpers.loadFixture(deployFixture);
    const [, executor] = await ethers.getSigners();

    await expect(taskChain.createTask("Test task", "", executor.address))
      .to.emit(taskChain, "TaskCreated")
      .withArgs(1, (await ethers.getSigners())[0].address, executor.address, "Test task");
  });

  it("Should prevent unauthorized users from changing task status", async function () {
    const { taskChain } = await networkHelpers.loadFixture(deployFixture);
    const [, executor, stranger] = await ethers.getSigners();

    await taskChain.createTask("Test task", "", executor.address);

    await expect((taskChain as any).connect(stranger).getFunction("toggleTaskStatus")(1)).to.be.revertedWith(
      "Only executor",
    );

    await (taskChain as any).connect(executor).getFunction("toggleTaskStatus")(1);

    const tasks = await taskChain.getTasks();
    expect(tasks[0].isCompleted).to.equal(true);
  });
});
