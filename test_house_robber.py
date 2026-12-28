import unittest
from house_robber import Solution


class TestHouseRobber(unittest.TestCase):
    def setUp(self):
        self.solution = Solution()

    def test_example_1(self):
        self.assertEqual(self.solution.rob([1, 2, 3, 1]), 4)

    def test_example_2(self):
        self.assertEqual(self.solution.rob([2, 7, 9, 3, 1]), 12)

    def test_empty(self):
        self.assertEqual(self.solution.rob([]), 0)

    def test_single_element(self):
        self.assertEqual(self.solution.rob([5]), 5)

    def test_two_elements(self):
        self.assertEqual(self.solution.rob([2, 1]), 2)


if __name__ == '__main__':
    unittest.main()
