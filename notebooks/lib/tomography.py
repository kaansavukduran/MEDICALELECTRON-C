"""Parallel-beam projection and ramp-filtered backprojection, detector pitch = 1."""
import numpy as np


def project(image, angles):
    n = len(image)
    bins = 2 * int(np.ceil(n / np.sqrt(2))) + 1
    y, x = np.indices(image.shape) - (n - 1) / 2
    rows = []
    for angle in angles:
        position = x * np.cos(angle) + y * np.sin(angle) + (bins-1)/2
        index = np.floor(position).astype(int)
        fraction = position-index
        row = np.zeros(bins)
        np.add.at(row, index, image*(1-fraction))
        np.add.at(row, index+1, image*fraction)
        rows.append(row)
    return np.array(rows)


def reconstruct(rows, angles, n):
    bins = rows.shape[1]
    k = np.arange(1-bins, bins)
    kernel = np.zeros(len(k))
    kernel[k == 0] = .25
    kernel[k % 2 == 1] = -1/(np.pi*k[k % 2 == 1])**2
    y, x = np.indices((n,n)) - (n-1)/2
    image = np.zeros((n,n))
    for row, angle in zip(rows, angles):
        filtered = np.convolve(row, kernel, mode="full")[bins-1:2*bins-1]
        position = x*np.cos(angle) + y*np.sin(angle) + (bins-1)/2
        image += np.interp(position, np.arange(bins), filtered, left=0, right=0)
    return image * np.pi / len(rows)


def shepp_logan(n):
    # Modified Shepp–Logan, conventional ten ellipses in normalized coordinates.
    ellipses = [(1,.69,.92,0,0,0),(-.8,.6624,.874,0,-.0184,0),
                (-.2,.11,.31,.22,0,-18),(-.2,.16,.41,-.22,0,18),
                (.1,.21,.25,0,.35,0),(.1,.046,.046,0,.1,0),
                (.1,.046,.046,0,-.1,0),(.1,.046,.023,-.08,-.605,0),
                (.1,.023,.023,0,-.606,0),(.1,.023,.046,.06,-.605,0)]
    y,x = np.mgrid[1:-1:complex(n),-1:1:complex(n)]
    result = np.zeros((n,n))
    for value, a, b, cx, cy, degree in ellipses:
        t=np.deg2rad(degree)
        u=(x-cx)*np.cos(t)+(y-cy)*np.sin(t)
        v=-(x-cx)*np.sin(t)+(y-cy)*np.cos(t)
        result[(u/a)**2+(v/b)**2<=1] += value
    return result
